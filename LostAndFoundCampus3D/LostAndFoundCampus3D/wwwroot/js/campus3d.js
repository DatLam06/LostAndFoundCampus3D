import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';

// ==========================================
// 1. KHỞI TẠO SCENE, CAMERA, RENDERER
// ==========================================
const container = document.getElementById('campus-canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe8f3fc);

const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(42, 32, 42);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// ==========================================
// 2. ÁNH SÁNG & ORBIT CONTROLS
// ==========================================
scene.add(new THREE.AmbientLight(0xffffff, 0.72));

const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
dirLight.position.set(35, 55, 25);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
const d = 55;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minDistance = 8;
controls.maxDistance = 115;
controls.target.set(0, 3, 0);

// 2 Group chính để chuyển đổi Toàn cảnh <-> Bên trong tầng
const exteriorGroup = new THREE.Group();
const interiorGroup = new THREE.Group();
interiorGroup.visible = false;
scene.add(exteriorGroup);
scene.add(interiorGroup);

let isInteriorMode = false;
let currentFloorSelection = null; // { building, code, floorNum }

// ==========================================
// 3. HÀM TẠO TEXTURE CỬA SỔ & NHÃN CHỮ NỔI
// ==========================================
function createFacadeTexture(baseColorHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Nền tường trắng xanh đặc trưng HUIT
    ctx.fillStyle = '#f4f8fb';
    ctx.fillRect(0, 0, 256, 64);

    // Viền sàn trên dưới màu xanh
    ctx.fillStyle = baseColorHex;
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillRect(0, 56, 256, 8);

    // Các ô cửa sổ kính + cột dọc
    for (let x = 8; x < 250; x += 32) {
        ctx.fillStyle = '#1e3a5f'; // Kính tối
        ctx.fillRect(x, 14, 20, 34);
        ctx.fillStyle = '#64b5f6'; // Phản chiếu nhẹ
        ctx.fillRect(x + 2, 16, 16, 10);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
}

function createTextSprite(text, bgColor = '#0d47a1', fontSize = 36) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(10, 10, 236, 60, 14);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 42);

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: texture, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(6.5, 2.0, 1);
    return sprite;
}

// ==========================================
// 4. MẶT ĐẤT, ĐƯỜNG, CÂY XANH & CỔNG CHÍNH
// ==========================================
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 130),
    new THREE.MeshStandardMaterial({ color: 0xdce7d5, roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
exteriorGroup.add(ground);

const yard = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 42),
    new THREE.MeshStandardMaterial({ color: 0xe2e6ea, roughness: 0.85 })
);
yard.rotation.x = -Math.PI / 2;
yard.position.set(-2, 0.05, 0);
yard.receiveShadow = true;
exteriorGroup.add(yard);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x90a4ae, roughness: 0.9 });
const roadLTT = new THREE.Mesh(new THREE.PlaneGeometry(9, 75), roadMat);
roadLTT.rotation.x = -Math.PI / 2;
roadLTT.position.set(34, 0.07, 0);
exteriorGroup.add(roadLTT);

const roadBXP = new THREE.Mesh(new THREE.PlaneGeometry(78, 7), roadMat);
roadBXP.rotation.x = -Math.PI / 2;
roadBXP.position.set(-2, 0.07, 24);
exteriorGroup.add(roadBXP);

const roadNDC = new THREE.Mesh(new THREE.PlaneGeometry(78, 6), roadMat);
roadNDC.rotation.x = -Math.PI / 2;
roadNDC.position.set(-2, 0.07, -24);
exteriorGroup.add(roadNDC);

// Bồn hoa tròn trước Tòa C
const fountain = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.4, 0.5, 24),
    new THREE.MeshStandardMaterial({ color: 0x4fc3f7 })
);
fountain.position.set(-16, 0.25, -3);
exteriorGroup.add(fountain);

// Cổng chính 140 Lê Trọng Tấn
const gateMat = new THREE.MeshStandardMaterial({ color: 0x1565c0 });
const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.2, 1.2), gateMat);
pillarL.position.set(25, 2.1, 2);
const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.2, 1.2), gateMat);
pillarR.position.set(25, 2.1, -6);
const gateTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 10), gateMat);
gateTop.position.set(25, 4.5, -2);
exteriorGroup.add(pillarL, pillarR, gateTop);

// Thêm cây xanh quanh sân trường
function addTree(x, z) {
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.35, 1.8, 8),
        new THREE.MeshStandardMaterial({ color: 0x6d4c41 })
    );
    trunk.position.set(x, 0.9, z);
    const leaves = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.4, 0),
        new THREE.MeshStandardMaterial({ color: 0x43a047 })
    );
    leaves.position.set(x, 2.5, z);
    leaves.castShadow = true;
    exteriorGroup.add(trunk, leaves);
}
[[-12, 5], [-4, 5], [4, 5], [-12, -5], [-4, -5], [4, -5], [24, 12], [24, -14]].forEach(([x, z]) => addTree(x, z));

// ==========================================
// 5. DỰNG CÁC TÒA NHÀ HUIT (CÓ CỬA SỔ & BIỂN TÊN)
// ==========================================
const clickableFloors = [];
const floorHeight = 2.4;

function createBuilding({ name, code, x, z, width, depth, floors, colorHex }) {
    const buildingGroup = new THREE.Group();
    buildingGroup.position.set(x, 0, z);
    const facadeTex = createFacadeTexture(colorHex);

    for (let i = 0; i < floors; i++) {
        const geo = new THREE.BoxGeometry(width, floorHeight - 0.1, depth);
        const mat = new THREE.MeshStandardMaterial({
            map: facadeTex,
            color: 0xffffff,
            roughness: 0.45
        });

        const floorMesh = new THREE.Mesh(geo, mat);
        floorMesh.position.y = i * floorHeight + floorHeight / 2;
        floorMesh.castShadow = true;
        floorMesh.receiveShadow = true;

        floorMesh.userData = {
            type: 'floor',
            building: name,
            code: code,
            floorNum: i + 1,
            floor: `Tầng ${i + 1}`
        };

        buildingGroup.add(floorMesh);
        clickableFloors.push(floorMesh);
    }

    // Mái
    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.35, 0.4, depth + 0.35),
        new THREE.MeshStandardMaterial({ color: 0x0d47a1 })
    );
    roof.position.y = floors * floorHeight + 0.2;
    roof.castShadow = true;
    buildingGroup.add(roof);

    // Biển tên tòa nhà nổi trên mái
    const label = createTextSprite(name, '#0d47a1', 34);
    label.position.y = floors * floorHeight + 2.2;
    buildingGroup.add(label);

    exteriorGroup.add(buildingGroup);
}

createBuilding({ name: 'Tòa F', code: 'F', x: 17, z: -2, width: 6.5, depth: 20, floors: 6, colorHex: '#1565c0' });
createBuilding({ name: 'Tòa A', code: 'A', x: 7.5, z: -13.5, width: 12, depth: 6.5, floors: 5, colorHex: '#1976d2' });
createBuilding({ name: 'Sảnh AB', code: 'AB', x: -1, z: -13.5, width: 5, depth: 7.2, floors: 5, colorHex: '#0d47a1' });
createBuilding({ name: 'Tòa B', code: 'B', x: -10, z: -13.5, width: 13, depth: 6.5, floors: 5, colorHex: '#1976d2' });
createBuilding({ name: 'Thư viện', code: 'TV', x: 12.5, z: 12.5, width: 9.5, depth: 8.5, floors: 3, colorHex: '#0288d1' });
createBuilding({ name: 'Tòa D', code: 'D', x: -4.5, z: 13.5, width: 24, depth: 6.5, floors: 3, colorHex: '#0288d1' });
createBuilding({ name: 'Tòa C', code: 'C', x: -24, z: -3, width: 7, depth: 15, floors: 3, colorHex: '#1565c0' });

// ==========================================
// 6. GHIM GIẢ (MOCK JSON)
// ==========================================
const mockItems = [
    { id: 1, title: 'Thẻ sinh viên HUIT', type: 'LOST', building: 'Tòa A', floor: 'Tầng 2 - Phòng A202', posX: 7.5, posY: 4.0, posZ: -9.8 },
    { id: 2, title: 'Bình giữ nhiệt Lock&Lock', type: 'FOUND', building: 'Tòa B', floor: 'Tầng 3 - Phòng B304', posX: -10.0, posY: 6.2, posZ: -9.8 },
    { id: 3, title: 'Tai nghe AirPods Pro', type: 'LOST', building: 'Tòa F', floor: 'Tầng 4 - Phòng F401', posX: 13.2, posY: 8.5, posZ: -1.0 },
    { id: 4, title: 'Chìa khóa xe Vision', type: 'FOUND', building: 'Thư viện', floor: 'Tầng 1', posX: 11.0, posY: 1.8, posZ: 7.8 },
    { id: 5, title: 'Áo khoác dù đen', type: 'LOST', building: 'Tòa D', floor: 'Tầng 2 - Phòng D203', posX: -4.0, posY: 4.0, posZ: 9.8 },
    { id: 6, title: 'Máy tính Casio fx-580VNX', type: 'FOUND', building: 'Tòa C', floor: 'Tầng 2 - Phòng C201', posX: -20.0, posY: 4.0, posZ: -3.0 }
];

const clickablePins = [];
mockItems.forEach(item => {
    const pinColor = item.type === 'LOST' ? 0xdc3545 : 0x198754;
    const pinGroup = new THREE.Group();
    pinGroup.position.set(item.posX, item.posY + 0.8, item.posZ);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 16, 16),
        new THREE.MeshStandardMaterial({ color: pinColor, roughness: 0.3 })
    );
    head.position.y = 0.75;
    const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 1.0, 12),
        new THREE.MeshStandardMaterial({ color: pinColor })
    );
    tail.rotation.x = Math.PI;

    head.userData = { type: 'pin', item };
    tail.userData = { type: 'pin', item };

    pinGroup.add(head, tail);
    exteriorGroup.add(pinGroup);
    clickablePins.push(head, tail);
});

// Ghim tạm màu vàng khi click chọn vị trí
const tempMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xffc107, emissive: 0x664d03 })
);
tempMarker.visible = false;
scene.add(tempMarker);

// ==========================================
// 7. CHẾ ĐỘ "MỔ TẦNG" (PHÒNG HỌC + DÃY BÀN)
// ==========================================
let clickableInteriorTargets = [];

function openFloorInterior(buildingName, code, floorNum) {
    isInteriorMode = true;
    exteriorGroup.visible = false;
    interiorGroup.visible = true;
    tempMarker.visible = false;

    // Xóa mặt bằng cũ nếu có
    while (interiorGroup.children.length > 0) {
        interiorGroup.remove(interiorGroup.children[0]);
    }
    clickableInteriorTargets = [];

    const numRooms = 6;
    const roomW = 8.5;
    const roomD = 10;
    const totalW = numRooms * roomW;

    // 1. Sàn hành lang phía trước
    const corridor = new THREE.Mesh(
        new THREE.BoxGeometry(totalW + 1, 0.3, 4),
        new THREE.MeshStandardMaterial({ color: 0xd7ccc8 })
    );
    corridor.position.set(0, -0.15, roomD / 2 + 2);
    corridor.receiveShadow = true;
    corridor.userData = {
        type: 'interior',
        building: buildingName,
        floor: `Tầng ${floorNum} - Hành lang`
    };
    interiorGroup.add(corridor);
    clickableInteriorTargets.push(corridor);

    // 2. Sinh 6 phòng học có bảng xanh, bàn GV & 3x4 dãy bàn SV
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xeceff1 });
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x1b5e20 });
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63 });

    for (let i = 0; i < numRooms; i++) {
        const roomName = `${code}${floorNum}0${i + 1}`;
        const rx = -totalW / 2 + roomW / 2 + i * roomW;

        // Sàn phòng học (click được)
        const roomFloor = new THREE.Mesh(
            new THREE.BoxGeometry(roomW - 0.2, 0.3, roomD),
            new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf5f5f5 : 0xeeeeee })
        );
        roomFloor.position.set(rx, -0.15, 0);
        roomFloor.receiveShadow = true;
        roomFloor.userData = {
            type: 'interior',
            building: buildingName,
            floor: `Tầng ${floorNum} - Phòng ${roomName}`
        };
        interiorGroup.add(roomFloor);
        clickableInteriorTargets.push(roomFloor);

        // Tường ngăn giữa các phòng (cắt thấp để nhìn từ trên xuống)
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.8, roomD), wallMat);
        wall.position.set(rx - roomW / 2, 0.9, 0);
        interiorGroup.add(wall);

        // Tường sau
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.8, 0.22), wallMat);
        backWall.position.set(rx, 0.9, -roomD / 2);
        interiorGroup.add(backWall);

        // Bảng xanh
        const board = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.1, 0.12), boardMat);
        board.position.set(rx, 1.0, -roomD / 2 + 0.18);
        interiorGroup.add(board);

        // Bàn giáo viên
        const teacherDesk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 0.9), deskMat);
        teacherDesk.position.set(rx + 1.8, 0.35, -roomD / 2 + 1.5);
        interiorGroup.add(teacherDesk);

        // 3 hàng x 2 cột dãy bàn sinh viên (click được trực tiếp vào bàn)
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 2; col++) {
                const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.85), deskMat);
                const dx = rx + (col === 0 ? -1.8 : 1.8);
                const dz = -1.2 + row * 2.1;
                desk.position.set(dx, 0.32, dz);
                desk.castShadow = true;
                desk.userData = {
                    type: 'interior',
                    building: buildingName,
                    floor: `Tầng ${floorNum} - Phòng ${roomName} (Dãy ${col + 1}, Bàn ${row + 1})`
                };
                interiorGroup.add(desk);
                clickableInteriorTargets.push(desk);
            }
        }

        // Nhãn số phòng (VD: A201, A202...)
        const roomLabel = createTextSprite(roomName, '#1565c0', 38);
        roomLabel.scale.set(3.5, 1.1, 1);
        roomLabel.position.set(rx, 2.6, 0);
        interiorGroup.add(roomLabel);
    }

    // Tường phải ngoài cùng
    const rightEndWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.8, roomD), wallMat);
    rightEndWall.position.set(totalW / 2, 0.9, 0);
    interiorGroup.add(rightEndWall);

    // Chuyển camera nhìn cận cảnh mặt bằng tầng
    camera.position.set(0, 24, 24);
    controls.target.set(0, 0, 0);

    // Cập nhật HUD
    document.getElementById('interior-bar').classList.remove('d-none');
    document.getElementById('interior-title').textContent = `${buildingName} — Tầng ${floorNum} (Click vào phòng / bàn học để cắm ghim)`;
    document.getElementById('btn-enter-floor').classList.add('d-none');
}

function exitFloorInterior() {
    isInteriorMode = false;
    interiorGroup.visible = false;
    exteriorGroup.visible = true;
    tempMarker.visible = false;

    camera.position.set(42, 32, 42);
    controls.target.set(0, 3, 0);
    document.getElementById('interior-bar').classList.add('d-none');
}

// ==========================================
// 8. RAYCASTER & TƯƠNG TÁC UI
// ==========================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let lastSelectedFloor = null;
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 5) return;

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    if (isInteriorMode) {
        // Click vào phòng học / dãy bàn bên trong
        const hits = raycaster.intersectObjects(clickableInteriorTargets);
        if (hits.length > 0) {
            const hit = hits[0];
            tempMarker.position.copy(hit.point).add(new THREE.Vector3(0, 0.45, 0));
            tempMarker.visible = true;

            updateSelectedLocationUI(
                hit.object.userData.building,
                hit.object.userData.floor,
                hit.point.x.toFixed(2),
                hit.point.y.toFixed(2),
                hit.point.z.toFixed(2),
                false
            );
        }
        return;
    }

    // Chế độ Toàn cảnh: ưu tiên click ghim trước
    const pinHits = raycaster.intersectObjects(clickablePins);
    if (pinHits.length > 0) {
        showPinInfo(pinHits[0].object.userData.item);
        return;
    }

    // Click tầng tòa nhà
    const floorHits = raycaster.intersectObjects(clickableFloors);
    if (floorHits.length > 0) {
        const hit = floorHits[0];
        const mesh = hit.object;

        if (lastSelectedFloor) lastSelectedFloor.material.color.setHex(0xffffff);
        mesh.material.color.setHex(0xffe082);
        lastSelectedFloor = mesh;

        tempMarker.position.copy(hit.point);
        tempMarker.visible = true;

        currentFloorSelection = {
            building: mesh.userData.building,
            code: mesh.userData.code,
            floorNum: mesh.userData.floorNum
        };

        updateSelectedLocationUI(
            mesh.userData.building,
            mesh.userData.floor,
            hit.point.x.toFixed(2),
            hit.point.y.toFixed(2),
            hit.point.z.toFixed(2),
            true
        );
    }
});

const panelTitle = document.getElementById('panel-title');
const panelContent = document.getElementById('panel-content');
const coordsBox = document.getElementById('selected-coords-box');
const outBuilding = document.getElementById('out-building');
const outFloor = document.getElementById('out-floor');
const outX = document.getElementById('out-x');
const outY = document.getElementById('out-y');
const outZ = document.getElementById('out-z');
const btnCreateItem = document.getElementById('btn-create-item');
const btnEnterFloor = document.getElementById('btn-enter-floor');

btnEnterFloor.addEventListener('click', () => {
    if (currentFloorSelection) {
        openFloorInterior(currentFloorSelection.building, currentFloorSelection.code, currentFloorSelection.floorNum);
    }
});

document.getElementById('btn-back-exterior').addEventListener('click', exitFloorInterior);

function updateSelectedLocationUI(building, floor, x, y, z, showEnterBtn) {
    panelTitle.textContent = 'Vị trí đã chọn';
    panelContent.textContent = showEnterBtn
        ? 'Bạn có thể mở sơ đồ phòng học bên trong hoặc đăng bài ngay.'
        : 'Đã chọn chính xác vị trí bên trong phòng học.';
    coordsBox.classList.remove('d-none');
    btnEnterFloor.classList.toggle('d-none', !showEnterBtn);

    outBuilding.textContent = building;
    outFloor.textContent = floor;
    outX.textContent = x;
    outY.textContent = y;
    outZ.textContent = z;

    const params = new URLSearchParams({ building, floor, posX: x, posY: y, posZ: z });
    btnCreateItem.href = `/Items/Create?${params.toString()}`;
}

function showPinInfo(item) {
    const badge = item.type === 'LOST'
        ? '<span class="badge bg-danger">LOST - Đồ mất</span>'
        : '<span class="badge bg-success">FOUND - Nhặt được</span>';

    panelTitle.textContent = item.title;
    panelContent.innerHTML = `
        <div class="mb-1">${badge}</div>
        <div><strong>Vị trí:</strong> ${item.building} - ${item.floor}</div>
        <div class="text-muted mt-1">Tọa độ: (${item.posX}, ${item.posY}, ${item.posZ})</div>
    `;
    coordsBox.classList.add('d-none');
}

// ==========================================
// 9. RESPONSIVE & VÒNG LẶP RENDER
// ==========================================
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

animate();