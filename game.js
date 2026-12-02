(() => {
  "use strict";

  const canvas = document.querySelector("#city");
  const ctx = canvas.getContext("2d");
  const cashEl = document.querySelector("#cash");
  const healthEl = document.querySelector("#health");
  const wantedEl = document.querySelector("#wanted");
  const inventoryCountEl = document.querySelector("#inventory-count");
  const objectiveTitleEl = document.querySelector("#objective-title");
  const objectiveDetailEl = document.querySelector("#objective-detail");
  const districtEl = document.querySelector("#district");
  const dialog = document.querySelector("#dialog");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogText = document.querySelector("#dialog-text");
  const dialogActions = document.querySelector("#dialog-actions");
  const chatBox = document.querySelector("#chat-box");
  const chatInput = document.querySelector("#chat-input");
  const phoneMapEl = document.querySelector("#phone-map");
  const toastEl = document.querySelector("#toast");

  const CELL = 560;
  const ROAD = 84;
  const DISTRICT_BLOCKS = 50;
  const SPAWN_POSITION = { x: 70, y: 310 };
  const CAPACITY = 8;
  const BUILDING_NAMES = {
    home: ["Maple House", "Little Brick House", "Juniper Place", "Corner Cottage", "Sunny Side Home", "The Green Door", "Oak Street Home"],
    hospital: ["Mercy General", "Northstar Medical", "St. Agnes Clinic", "Cityside Hospital", "Goodcare Health", "Beacon Medical Center"],
    police: ["Central Precinct", "District 8 Station", "Community Safety Hub", "Harbor Police", "Northside Precinct"],
    school: ["Riverside School", "Bright Futures Academy", "Lincoln Primary", "Maplewood School", "City Arts Academy", "Westside Learning Center"],
    shop: ["Lucky Mart", "Corner Basket", "Daily Goods", "Sunrise Market", "Little Owl Grocery", "Fresh Stop"],
    weapon: ["Iron & Oak Outfitters", "Safe Harbor Supply", "Bluebird Sporting Goods", "Pioneer Arms", "Ranger Supply"],
    cafe: ["Second Cup Cafe", "Honeycomb Diner", "Little Skillet", "Morning Bell", "Bluebird Cafe", "The Daily Plate"],
    bank: ["Union Bank", "First City Credit", "People's Savings", "Landmark Financial"],
    office: ["Civic Tower", "Pioneer Plaza", "Evergreen Offices", "Northstar House", "The Exchange"],
    apartment: ["Willow Court", "Parkview Flats", "The Linden", "Redbrick Apartments", "Sunset Residences"],
    library: ["Oak Street Library", "The Reading Room", "Central Library", "Storyhouse"],
    museum: ["City Museum", "Museum of Everyday Things", "Riverside History Museum", "The Little Gallery", "Museum of Natural History"],
    zoo: ["Willow Park Zoo", "City Wildlife Gardens", "The Neighborhood Zoo", "Greenway Animal Park"],
    shelter: ["The Open Door Shelter", "Juniper Community Kitchen", "Harbor Night Shelter", "The Welcome Center"],
    farm: ["Meadowbrook Farm", "Green Acres", "Little Orchard", "Riverside Farm"],
    cabin: ["Pinecone Cabin", "Creekside Cottage", "The Old Farmhouse", "Meadow Cabin"],
    electronics: ["Signal & Circuit", "Pocket Tech", "Juniper Electronics", "Brightside Devices"],
    hardware: ["Toolbox Supply", "Northside Hardware", "Juniper Home & Hardware", "The Fix-It Shop"],
    hotel: ["The Juniper Hotel", "Grand Maple Hotel", "Riverside Inn", "The Civic House"],
    fire: ["Firehouse 12", "Central Fire Station", "Engine House"],
    garage: ["Wheels & Wrenches", "Cityline Motors", "Piston Garage", "Quick Fix Auto"],
    warehouse: ["Foundry Warehouse", "Railway Stores", "The Depot", "Mason Street Storage"],
    park: ["Pocket Park", "Garden Square", "Willow Green", "Little Commons"],
    nightclub: ["After Hours", "The Neon Room", "Velvet Underground", "Side Street Social"]
  };
  const ARCHETYPES = {
    home: { color: "#b86f54", roof: "#d68d67", floors: 2, label: "HOME" },
    hospital: { color: "#e5e6db", roof: "#b9d1c5", floors: 5, label: "HOSPITAL" },
    police: { color: "#647f9a", roof: "#91a9b5", floors: 3, label: "POLICE" },
    school: { color: "#d7aa56", roof: "#bd7947", floors: 3, label: "SCHOOL" },
    shop: { color: "#8da968", roof: "#c5b36c", floors: 1, label: "MARKET" },
    weapon: { color: "#827866", roof: "#aaa18c", floors: 1, label: "SUPPLY" },
    cafe: { color: "#cc8762", roof: "#e3b887", floors: 1, label: "CAFE" },
    bank: { color: "#baae82", roof: "#ddd1a2", floors: 4, label: "BANK" },
    office: { color: "#718d98", roof: "#acc2be", floors: 7, label: "OFFICES" },
    apartment: { color: "#bb866d", roof: "#d4ad83", floors: 5, label: "APARTMENTS" },
    library: { color: "#718d72", roof: "#a9bf94", floors: 3, label: "LIBRARY" },
    museum: { color: "#d1b987", roof: "#e5d5ad", floors: 3, label: "MUSEUM" },
    zoo: { color: "#72966c", roof: "#a8bd79", floors: 2, label: "ZOO" },
    shelter: { color: "#b29376", roof: "#d0b38f", floors: 2, label: "SHELTER" },
    farm: { color: "#8d9d59", roof: "#c5b870", floors: 1, label: "FARM" },
    cabin: { color: "#986f50", roof: "#c08d5f", floors: 1, label: "COUNTRY HOME" },
    electronics: { color: "#648b91", roof: "#a7c7b5", floors: 2, label: "ELECTRONICS" },
    hardware: { color: "#9b7955", roof: "#cfaa72", floors: 2, label: "HARDWARE" },
    hotel: { color: "#8a7087", roof: "#d0ad98", floors: 6, label: "HOTEL" },
    fire: { color: "#bc5e4d", roof: "#d98a61", floors: 2, label: "FIRE STATION" },
    garage: { color: "#777d75", roof: "#a9aa91", floors: 1, label: "GARAGE" },
    warehouse: { color: "#8d795f", roof: "#bca27b", floors: 1, label: "WAREHOUSE" },
    park: { color: "#588660", roof: "#8bb66e", floors: 1, label: "PARK" },
    nightclub: { color: "#6d618c", roof: "#b683a3", floors: 2, label: "NIGHTLIFE" }
  };
  const STREET_NAMES = ["Juniper", "Maple", "Broad", "Willow", "Market", "Cedar", "Harbor", "Pine", "Union", "Garden", "River", "Oak"];
  const ITEM_PRICE = { "Pocket knife": 45, "Work vest": 120, "First aid kit": 55, "Handgun": 240, "Ammo": 35, Phone: 160, Crowbar: 85 };
  const keys = new Set();
  const buildingCache = new Map();
  let width = 0;
  let height = 0;
  let lastTime = 0;
  let elapsed = 0;
  let toastTimer;
  let policeTimer = 0;
  let hitCooldown = 0;
  let currentInterior = null;
  let currentInteraction = null;
  let nextNpcId = 1;
  let deathCache = null;
  let activeQuest = null;
  let bullets = [];
  let contacts = [];
  let messages = [];
  let phoneNextTextAt = 0;
  const robbedBuildings = new Set();
  const districtNames = ["Inner City", "Outer City", "Country", "Homeless Row", "Poor Neighborhood", "Rich Quarter", "Crime Corridor", "Gang Territory"];
  const districtColors = {
    "Inner City": "#42574c", "Outer City": "#4c604b", Country: "#617746",
    "Homeless Row": "#66594c", "Poor Neighborhood": "#555b4d",
    "Rich Quarter": "#687653", "Crime Corridor": "#514c45", "Gang Territory": "#574d55"
  };
  const districtBuildingTypes = {
    "Inner City": ["office", "bank", "hotel", "cafe", "apartment", "museum", "shop", "library", "electronics", "hardware"],
    "Outer City": ["home", "apartment", "school", "shop", "cafe", "park", "garage", "electronics", "hardware", "hotel"],
    Country: ["farm", "cabin", "park", "home", "warehouse"],
    "Homeless Row": ["shelter", "shop", "warehouse", "cafe", "apartment"],
    "Poor Neighborhood": ["apartment", "shop", "garage", "shelter", "warehouse", "home", "electronics", "hardware"],
    "Rich Quarter": ["office", "bank", "hotel", "apartment", "museum", "zoo", "cafe", "home", "electronics", "hardware"],
    "Crime Corridor": ["warehouse", "weapon", "nightclub", "garage", "shop", "police"],
    "Gang Territory": ["weapon", "warehouse", "nightclub", "apartment", "home", "shop"]
  };

  const player = {
    x: SPAWN_POSITION.x, y: SPAWN_POSITION.y, health: 100, cash: 45, wanted: 0, inventory: [],
    ammo: 0, phone: false, phoneNumber: "",
    vehicle: null, vehicleMode: false,
    outfit: 0, speed: 190, facing: "down", homeUnlocked: false,
    home: { size: 1, color: 0, furniture: 0, storage: [] }
  };
  const outfitColors = ["#e8c35e", "#6dbbc0", "#d97669"];
  let people = [];
  let cops = [];
  const outfitNames = ["mustard jacket", "teal jacket", "red jacket"];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function hash(x, y, salt = 0) {
    let n = (x * 374761393 + y * 668265263 + salt * 1442695041) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }

  function randomFrom(seed, list) {
    return list[seed % list.length];
  }

  function getDistrictForBlock(gx, gy) {
    const regionX = Math.floor(gx / DISTRICT_BLOCKS);
    const regionY = Math.floor(gy / DISTRICT_BLOCKS);
    if (regionX === 0 && regionY === 0) return "Inner City";
    if (Math.hypot(regionX, regionY) > 2 && hash(regionX, regionY, 71) % 3 !== 0) return "Country";
    return randomFrom(hash(regionX, regionY, 509), districtNames.slice(1));
  }

  function getBuilding(gx, gy, slot) {
    const key = `${gx},${gy},${slot}`;
    if (buildingCache.has(key)) return buildingCache.get(key);
    const seed = hash(gx, gy, slot + 17);
    const types = Object.keys(ARCHETYPES);
    const district = getDistrictForBlock(gx, gy);
    const weights = ["shop", "cafe", "apartment", "office", "warehouse", "home", "shop", "park", "school", "hospital", "police", "bank", "library", "fire", "garage", "nightclub", "weapon", "museum", "zoo", "hardware", "hotel"];
    const localTypes = districtBuildingTypes[district];
    for (let i = 0; i < 7; i++) weights.push(localTypes[hash(gx, gy, slot + i * 19) % localTypes.length]);
    let type = weights[seed % weights.length];
    if (gx === 0 && gy === 0 && slot === 0) type = "home";
    if (gx === 0 && gy === 0 && slot === 1) type = "cafe";
    if (gx === 0 && gy === 0 && slot === 2) type = "shop";
    if (!types.includes(type)) type = "home";
    const variantSeed = hash(gx, gy, slot + 113);
    const names = BUILDING_NAMES[type];
    const name = type === "home" && gx === 0 && gy === 0 && slot === 0
      ? "Your Little House"
      : `${randomFrom(hash(gx, gy, slot + 217), STREET_NAMES)} ${randomFrom(variantSeed, names)}`;
    const col = slot % 2;
    const row = Math.floor(slot / 2);
    const building = {
      id: key, gx, gy, slot, type, name, seed, district,
      x: gx * CELL + 96 + col * 196,
      y: gy * CELL + 96 + row * 196,
      w: 168, h: 162,
      floors: ARCHETYPES[type].floors + (variantSeed % 3 === 0 && type !== "park" && type !== "home" ? 1 : 0),
      tint: variantSeed % 3,
      npc: null
    };
    building.doorX = building.x + building.w / 2;
    building.doorY = building.y + building.h + 13;
    buildingCache.set(key, building);
    return building;
  }

  function buildingsNear(x, y, range = 2) {
    const gx = Math.floor(x / CELL);
    const gy = Math.floor(y / CELL);
    const found = [];
    for (let bx = gx - range; bx <= gx + range; bx++) {
      for (let by = gy - range; by <= gy + range; by++) {
        for (let slot = 0; slot < 4; slot++) found.push(getBuilding(bx, by, slot));
      }
    }
    return found;
  }

  function buildingById(id) {
    const [gx, gy, slot] = id.split(",").map(Number);
    return getBuilding(gx, gy, slot);
  }

  function nearbyBuilding() {
    let best = null;
    let bestDistance = 60;
    for (const building of buildingsNear(player.x, player.y, 1)) {
      const distance = Math.hypot(player.x - building.doorX, player.y - building.doorY);
      if (distance < bestDistance) { best = building; bestDistance = distance; }
    }
    return best;
  }

  function streetPerson(gx, gy, index) {
    const seed = hash(gx, gy, index + 903);
    const types = ["neighbor", "courier", "shopper", "criminal", "dog", "cat"];
    const type = randomFrom(seed, types);
    const x = gx * CELL + 100 + hash(gx, gy, index + 6) % 360;
    const y = gy * CELL + 100 + hash(gx, gy, index + 13) % 360;
    return {
      id: `s-${gx}-${gy}-${index}`, x, y, type, alive: true, health: 100, hostile: false, attackCooldown: 0,
      color: randomFrom(hash(gx, gy, index + 77), ["#da8a72", "#8ba6cf", "#a9be7f", "#c79bb6", "#d0ad71"]),
      phase: (seed % 1000) / 1000 * Math.PI * 2,
      name: type === "criminal" ? "Rook" : type === "dog" ? "a friendly dog" : type === "cat" ? "a curious cat" :
        randomFrom(hash(gx, gy, index + 444), ["Maya", "Jordan", "Sam", "Alex", "Riley", "Noah", "Ari", "Casey"])
    };
  }

  function peopleNear() {
    const gx = Math.floor(player.x / CELL);
    const gy = Math.floor(player.y / CELL);
    const seen = new Set(people.map(person => person.id));
    for (let x = gx - 2; x <= gx + 2; x++) {
      for (let y = gy - 2; y <= gy + 2; y++) {
        for (let i = 0; i < 4; i++) {
          const npc = streetPerson(x, y, i);
          if (!seen.has(npc.id)) people.push(npc);
        }
      }
    }
    people = people.filter(npc => Math.abs(npc.x - player.x) < CELL * 3 && Math.abs(npc.y - player.y) < CELL * 3);
  }

  function roundedRect(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function drawBuilding(building) {
    const spec = ARCHETYPES[building.type];
    const palette = [spec.color, spec.roof, "#f1d29b"];
    const wall = palette[building.tint];
    const { x, y, w, h } = building;
    if (building.type === "park") {
      roundedRect(x, y, w, h, 22, "#669263");
      for (let i = 0; i < 5; i++) {
        const tx = x + 24 + hash(building.gx, building.gy, i + building.slot * 20) % 120;
        const ty = y + 23 + hash(building.gx, building.gy, i + building.slot * 34) % 118;
        ctx.fillStyle = "#315c45";
        ctx.beginPath(); ctx.arc(tx + 3, ty + 5, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i % 2 ? "#87b773" : "#a1c17a";
        ctx.beginPath(); ctx.arc(tx, ty, 15, 0, Math.PI * 2); ctx.fill();
      }
      roundedRect(x + 62, y + 81, 44, 8, 3, "#beae7b");
      drawBuildingLabel(building, spec.label);
      return;
    }
    ctx.save();
    ctx.shadowColor = "#14211d99";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    const facade = ctx.createLinearGradient(x, y, x + w, y + h);
    facade.addColorStop(0, "#ffffff2b");
    facade.addColorStop(.48, wall);
    facade.addColorStop(1, "#26302d55");
    ctx.fillStyle = facade;
    ctx.fillRect(x, y, w, h);
    const roof = ctx.createLinearGradient(x, y, x, y + 28);
    roof.addColorStop(0, "#ffffff42");
    roof.addColorStop(1, spec.roof);
    ctx.fillStyle = roof;
    ctx.fillRect(x, y, w, 23 + Math.min(building.floors, 5));
    ctx.fillStyle = "#202c2b1f";
    ctx.fillRect(x + 7, y + 28, w - 14, h - 36);
    if (building.type === "school") {
      ctx.fillStyle = "#f4e3ba";
      ctx.fillRect(x + 72, y + 31, 24, 27);
      ctx.fillStyle = "#8b5f46"; ctx.fillRect(x + 82, y + 31, 3, 27);
      ctx.fillStyle = "#bd4940"; ctx.fillRect(x + 83, y - 10, 4, 17);
    } else if (building.type === "hospital") {
      roundedRect(x + 72, y + 29, 24, 25, 4, "#f7f5e9");
      ctx.fillStyle = "#e87468"; ctx.fillRect(x + 82, y + 33, 5, 17); ctx.fillRect(x + 76, y + 39, 17, 5);
    } else if (building.type === "police") {
      ctx.fillStyle = "#e9c65e"; ctx.fillRect(x + 81, y - 8, 7, 9);
      ctx.fillStyle = "#e2eee9"; ctx.fillRect(x + 65, y + 33, 38, 6);
      ctx.fillStyle = "#dcbf63"; ctx.font = "bold 7px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("POLICE", x + 84, y + 39);
    } else if (building.type === "fire") {
      ctx.fillStyle = "#f1e2bd"; ctx.fillRect(x + 70, y + 31, 30, 30);
      ctx.fillStyle = "#bb5548"; ctx.fillRect(x + 83, y + 31, 5, 30); ctx.fillRect(x + 70, y + 43, 30, 5);
    } else if (building.type === "bank") {
      ctx.fillStyle = "#d9cca4";
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 24 + i * 36, y + 28, 12, 57);
      ctx.fillRect(x + 15, y + 27, 138, 8);
    } else if (building.type === "nightclub") {
      roundedRect(x + 59, y + 32, 54, 18, 5, "#d994ca");
      ctx.fillStyle = "#fff1ea"; ctx.font = "bold 8px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("OPEN LATE", x + 86, y + 44);
    } else if (building.type === "weapon") {
      ctx.fillStyle = "#f0d07a"; ctx.fillRect(x + 57, y + 34, 57, 6);
      ctx.fillStyle = "#252c28"; ctx.font = "bold 8px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("SUPPLY", x + 85, y + 40);
    } else if (building.type === "museum") {
      ctx.fillStyle = "#f4e8cc";
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 21 + i * 38, y + 31, 12, 41);
      ctx.fillRect(x + 13, y + 28, 144, 7);
      ctx.fillStyle = "#987b50"; ctx.fillRect(x + 9, y + 76, 150, 5);
    } else if (building.type === "zoo") {
      ctx.strokeStyle = "#e7d6a5"; ctx.lineWidth = 3;
      ctx.strokeRect(x + 14, y + 34, 140, 55);
      ctx.fillStyle = "#b5c77a"; ctx.fillRect(x + 19, y + 40, 130, 45);
      ctx.fillStyle = "#7a503c"; ctx.font = "bold 8px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("WILDLIFE", x + 84, y + 35);
    } else if (building.type === "shelter") {
      roundedRect(x + 54, y + 31, 62, 18, 5, "#f1e2c6");
      ctx.fillStyle = "#755b48"; ctx.font = "bold 7px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("WELCOME", x + 85, y + 43);
    } else if (building.type === "farm" || building.type === "cabin") {
      ctx.fillStyle = building.type === "farm" ? "#b35d4c" : "#6f4a36";
      ctx.beginPath(); ctx.moveTo(x + 16, y + 50); ctx.lineTo(x + 84, y + 19); ctx.lineTo(x + 152, y + 50); ctx.closePath(); ctx.fill();
    } else if (building.type === "electronics") {
      roundedRect(x + 52, y + 31, 65, 20, 5, "#e5eee0");
      ctx.fillStyle = "#294349"; ctx.font = "bold 8px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("PHONE SHOP", x + 84, y + 44);
    } else {
      ctx.fillStyle = "#f3d37e"; ctx.fillRect(x + 71, y + 30, 29, 17);
      ctx.fillStyle = "#34453e"; ctx.font = "bold 7px 'DM Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(spec.label, x + 85, y + 41);
    }
    const cols = building.type === "home" || building.type === "cafe" || building.type === "shop" ? 2 : 3;
    const rows = Math.min(4, building.floors);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const wx = x + 19 + col * (w - 47) / Math.max(1, cols - 1);
        const wy = y + 63 + row * 20;
        ctx.fillStyle = "#3e4541";
        ctx.fillRect(wx - 2, wy - 2, 17, 15);
        ctx.fillStyle = "#54747a";
        ctx.fillRect(wx, wy, 13, 11);
        ctx.fillStyle = "#d5e0d577";
        ctx.fillRect(wx + 2, wy + 2, 2, 7);
        ctx.fillStyle = "#3e4541";
        ctx.fillRect(wx + 6, wy, 1, 11);
        ctx.fillRect(wx, wy + 8, 13, 1);
        ctx.fillStyle = "#ffffff30";
        ctx.fillRect(wx + 1, wy + 1, 11, 1);
      }
      ctx.fillStyle = "#18262326";
      ctx.fillRect(x + 12, y + 61 + row * 20, w - 24, 1);
    }
    ctx.fillStyle = "#ffffff1f";
    ctx.fillRect(x + 3, y + 25, w - 6, 2);
    ctx.fillStyle = "#16232145";
    ctx.fillRect(x + 3, y + h - 5, w - 6, 3);
    ctx.fillStyle = building.type === "police" ? "#263d53" : "#65483b";
    ctx.fillRect(building.doorX - 9, y + h - 29, 18, 29);
    ctx.fillStyle = "#eed198";
    ctx.beginPath(); ctx.arc(building.doorX + 5, y + h - 16, 1.5, 0, Math.PI * 2); ctx.fill();
    drawBuildingLabel(building, spec.label);
  }

  function drawBuildingLabel(building, tag) {
    ctx.textAlign = "center";
    ctx.font = "600 10px 'DM Sans', sans-serif";
    const name = building.name.length > 23 ? `${building.name.slice(0, 21)}…` : building.name;
    const labelWidth = Math.min(building.w + 28, Math.max(75, ctx.measureText(name).width + 16));
    roundedRect(building.x + building.w / 2 - labelWidth / 2, building.y + building.h + 3, labelWidth, 31, 6, "#172421e8");
    ctx.fillStyle = "#f4f1e4";
    ctx.fillText(name, building.x + building.w / 2, building.y + building.h + 15);
    ctx.fillStyle = "#cbf27a";
    ctx.font = "500 7px 'DM Mono', monospace";
    ctx.fillText(tag, building.x + building.w / 2, building.y + building.h + 26);
  }

  function drawRoads(camX, camY) {
    const minX = Math.floor((camX - width / 2) / CELL) - 1;
    const maxX = Math.ceil((camX + width / 2) / CELL) + 1;
    const minY = Math.floor((camY - height / 2) / CELL) - 1;
    const maxY = Math.ceil((camY + height / 2) / CELL) + 1;
    ctx.fillStyle = "#314a3e";
    ctx.fillRect(camX - width / 2 - 20, camY - height / 2 - 20, width + 40, height + 40);
    for (let gx = minX; gx <= maxX; gx++) {
      for (let gy = minY; gy <= maxY; gy++) {
        const district = getDistrictForBlock(gx, gy);
        ctx.fillStyle = districtColors[district];
        ctx.fillRect(gx * CELL + ROAD / 2, gy * CELL + ROAD / 2, CELL - ROAD, CELL - ROAD);
        if (district === "Country" || district === "Rich Quarter") {
          ctx.fillStyle = district === "Country" ? "#a1af6a50" : "#d1c38a33";
          for (let i = 0; i < 5; i++) {
            const px = gx * CELL + ROAD + hash(gx, gy, i + 50) % (CELL - ROAD * 2);
            const py = gy * CELL + ROAD + hash(gx, gy, i + 60) % (CELL - ROAD * 2);
            ctx.beginPath(); ctx.arc(px, py, district === "Country" ? 9 : 5, 0, Math.PI * 2); ctx.fill();
          }
        } else if (district === "Homeless Row") {
          ctx.fillStyle = "#a8896866";
          for (let i = 0; i < 2; i++) {
            const tx = gx * CELL + 104 + i * 95;
            const ty = gy * CELL + CELL - 112;
            ctx.beginPath(); ctx.moveTo(tx, ty + 18); ctx.lineTo(tx + 18, ty); ctx.lineTo(tx + 36, ty + 18); ctx.closePath(); ctx.fill();
          }
        } else if (district === "Gang Territory" || district === "Crime Corridor") {
          ctx.fillStyle = district === "Gang Territory" ? "#a2658c44" : "#c1846544";
          ctx.fillRect(gx * CELL + CELL - 135, gy * CELL + CELL - 130, 42, 4);
          ctx.fillRect(gx * CELL + CELL - 129, gy * CELL + CELL - 119, 31, 4);
        }
      }
    }
    ctx.fillStyle = "#667267";
    for (let gx = minX; gx <= maxX + 1; gx++) ctx.fillRect(gx * CELL - ROAD / 2 - 8, camY - height / 2 - 30, ROAD + 16, height + 60);
    for (let gy = minY; gy <= maxY + 1; gy++) ctx.fillRect(camX - width / 2 - 30, gy * CELL - ROAD / 2 - 8, width + 60, ROAD + 16);
    ctx.fillStyle = "#374345";
    for (let gx = minX; gx <= maxX + 1; gx++) ctx.fillRect(gx * CELL - ROAD / 2, camY - height / 2 - 30, ROAD, height + 60);
    for (let gy = minY; gy <= maxY + 1; gy++) ctx.fillRect(camX - width / 2 - 30, gy * CELL - ROAD / 2, width + 60, ROAD);
    ctx.fillStyle = "#b8b8a566";
    for (let gx = minX; gx <= maxX + 1; gx++) {
      ctx.fillRect(gx * CELL - ROAD / 2, camY - height / 2 - 30, 2, height + 60);
      ctx.fillRect(gx * CELL + ROAD / 2 - 2, camY - height / 2 - 30, 2, height + 60);
    }
    for (let gy = minY; gy <= maxY + 1; gy++) {
      ctx.fillRect(camX - width / 2 - 30, gy * CELL - ROAD / 2, width + 60, 2);
      ctx.fillRect(camX - width / 2 - 30, gy * CELL + ROAD / 2 - 2, width + 60, 2);
    }
    ctx.fillStyle = "#b9b8aa25";
    for (let gx = minX; gx <= maxX + 1; gx++) {
      for (let gy = minY; gy <= maxY + 1; gy++) {
        const cx = gx * CELL, cy = gy * CELL;
        for (let offset = -1; offset <= 1; offset += 2) {
          for (let stripe = -3; stripe <= 3; stripe++) {
            ctx.fillRect(cx + stripe * 8 - 3, cy + offset * 54 - 2, 5, 4);
            ctx.fillRect(cx + offset * 54 - 2, cy + stripe * 8 - 3, 4, 5);
          }
        }
      }
    }
    ctx.strokeStyle = "#a9aa9a22";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = minX; gx <= maxX + 1; gx++) {
      for (let gy = minY; gy <= maxY + 1; gy++) {
        for (let slab = 1; slab < 7; slab++) {
          const offset = slab * 10;
          ctx.moveTo(gx * CELL - ROAD / 2 - 7, gy * CELL + offset);
          ctx.lineTo(gx * CELL - ROAD / 2 - 7, gy * CELL + offset + 1);
          ctx.moveTo(gx * CELL + ROAD / 2 + 7, gy * CELL + offset);
          ctx.lineTo(gx * CELL + ROAD / 2 + 7, gy * CELL + offset + 1);
        }
      }
    }
    ctx.stroke();
    ctx.fillStyle = "#181f20";
    for (let gx = minX; gx <= maxX; gx++) {
      for (let gy = minY; gy <= maxY; gy++) {
        for (let mark = 0; mark < 4; mark++) {
          const px = gx * CELL + 15 + hash(gx, gy, mark + 301) % (CELL - 30);
          const py = gy * CELL + 15 + hash(gx, gy, mark + 401) % (CELL - 30);
          ctx.globalAlpha = .05 + (hash(gx, gy, mark + 501) % 8) / 100;
          ctx.fillRect(px, py, 1 + mark % 2, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#c9b98166";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    for (let gx = minX; gx <= maxX + 1; gx++) { ctx.moveTo(gx * CELL, camY - height / 2 - 25); ctx.lineTo(gx * CELL, camY + height / 2 + 25); }
    for (let gy = minY; gy <= maxY + 1; gy++) { ctx.moveTo(camX - width / 2 - 25, gy * CELL); ctx.lineTo(camX + width / 2 + 25, gy * CELL); }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#8e99804a";
    for (let gx = minX; gx <= maxX; gx++) {
      for (let gy = minY; gy <= maxY; gy++) {
        const x = gx * CELL, y = gy * CELL;
        for (let i = 0; i < 4; i++) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(i * Math.PI / 2);
          ctx.fillRect(ROAD / 2 + 10, ROAD / 2 + 13, 3, 3);
          ctx.restore();
        }
      }
    }
  }

  function carAt(gx, gy, axis, index) {
    const seed = hash(gx, gy, index + (axis === "h" ? 31 : 71));
    const phase = ((elapsed * (axis === "h" ? 67 : 59) * (seed % 3 === 0 ? -1 : 1)) + seed % CELL) % CELL;
    const pos = (phase + CELL) % CELL;
    const shade = randomFrom(seed, ["#d77d59", "#e7d36e", "#8eabc0", "#d2ded0", "#b77eaa"]);
    return axis === "h"
      ? { x: gx * CELL + pos, y: gy * CELL + (seed % 2 ? -22 : 22), axis, color: shade }
      : { x: gx * CELL + (seed % 2 ? -22 : 22), y: gy * CELL + pos, axis, color: shade };
  }

  function drawCar(car) {
    ctx.save(); ctx.translate(car.x, car.y);
    if (car.axis === "v") ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#11181777";
    ctx.beginPath(); ctx.ellipse(1, 3, 19, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c2424";
    ctx.fillRect(-13, -10, 8, 3); ctx.fillRect(7, -10, 8, 3);
    ctx.fillRect(-13, 7, 8, 3); ctx.fillRect(7, 7, 8, 3);
    roundedRect(-16, -8, 32, 16, 5, "#252b2a");
    roundedRect(-14, -7, 28, 14, 4, car.color);
    ctx.fillStyle = "#25383b"; ctx.fillRect(-7, -6, 12, 12);
    ctx.fillStyle = "#9cb5b6"; ctx.fillRect(-5, -5, 8, 10);
    ctx.fillStyle = "#d7e2dd66"; ctx.fillRect(-4, -5, 2, 8);
    ctx.fillStyle = "#617577"; ctx.fillRect(7, -5, 4, 10);
    ctx.fillStyle = "#f1d98a"; ctx.fillRect(13, -5, 2, 3); ctx.fillRect(13, 2, 2, 3);
    ctx.fillStyle = "#c95d4f"; ctx.fillRect(-15, -5, 2, 3); ctx.fillRect(-15, 2, 2, 3);
    ctx.restore();
  }

  function drawPerson(x, y, color, label, size = 9) {
    ctx.fillStyle = "#17231e66";
    ctx.beginPath(); ctx.ellipse(x, y + 7, size * 1.05, size * .5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#343c3a";
    ctx.beginPath(); ctx.ellipse(x - 3, y + 5, size * .28, size * .48, -.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 3, y + 5, size * .28, size * .48, .12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222d2b";
    ctx.beginPath(); ctx.ellipse(x, y + 1, size * .64, size * .75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, size * .62, size * .72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4d0ad";
    ctx.beginPath(); ctx.arc(x, y - size * .62, size * .43, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a3932";
    ctx.beginPath(); ctx.arc(x, y - size * .72, size * .43, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff33";
    ctx.beginPath(); ctx.ellipse(x - size * .2, y - 1, size * .12, size * .36, 0, 0, Math.PI * 2); ctx.fill();
    if (label) {
      ctx.font = "10px 'DM Sans', sans-serif"; ctx.textAlign = "center";
      const labelWidth = ctx.measureText(label).width + 10;
      roundedRect(x - labelWidth / 2, y - size - 22, labelWidth, 15, 5, "#172421dc");
      ctx.fillStyle = "#f4f1e4"; ctx.fillText(label, x, y - size - 11);
    }
  }

  function drawAnimal(x, y, species) {
    ctx.fillStyle = "#17231e66";
    ctx.beginPath(); ctx.ellipse(x, y + 6, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = species === "cat" ? "#d39b66" : "#c89b68";
    ctx.beginPath(); ctx.ellipse(x, y, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 8, y - 4, 5, 0, Math.PI * 2); ctx.fill();
    if (species === "cat") {
      ctx.beginPath(); ctx.moveTo(x + 5, y - 7); ctx.lineTo(x + 6, y - 13); ctx.lineTo(x + 10, y - 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 10, y - 8); ctx.lineTo(x + 14, y - 13); ctx.lineTo(x + 14, y - 5); ctx.fill();
      ctx.strokeStyle = "#d39b66"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x - 10, y - 7, 7, Math.PI, Math.PI * 1.65); ctx.stroke();
    } else {
      ctx.fillStyle = "#8b634b";
      ctx.beginPath(); ctx.ellipse(x + 6, y - 7, 2, 4, -.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 11, y - 7, 2, 4, .4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#352c27";
    ctx.beginPath(); ctx.arc(x + 10, y - 4, 1, 0, Math.PI * 2); ctx.fill();
  }

  function drawBullets() {
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (const bullet of bullets) {
      ctx.strokeStyle = bullet.team === "police" ? "#ff8b79" : "#ffe38a";
      ctx.beginPath();
      ctx.moveTo(bullet.x - bullet.vx * .025, bullet.y - bullet.vy * .025);
      ctx.lineTo(bullet.x, bullet.y);
      ctx.stroke();
      ctx.fillStyle = "#fff8d8";
      ctx.beginPath(); ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawSpeechBubble(x, y, text, expires, color) {
    if (!text || elapsed >= expires) return;
    ctx.save();
    ctx.font = "11px 'DM Sans', sans-serif";
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > 190 && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    const bubbleWidth = Math.min(210, Math.max(70, ...lines.map(item => ctx.measureText(item).width)) + 18);
    const bubbleHeight = lines.length * 15 + 12;
    const left = Math.max(x - bubbleWidth / 2, player.x - width / 2 + 8);
    const top = y - 32 - bubbleHeight;
    roundedRect(left, top, bubbleWidth, bubbleHeight, 8, "#f6f2e8ef");
    ctx.fillStyle = "#34413c";
    ctx.textAlign = "center";
    lines.forEach((item, index) => ctx.fillText(item, left + bubbleWidth / 2, top + 16 + index * 15));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 5, top + bubbleHeight);
    ctx.lineTo(x, top + bubbleHeight + 7);
    ctx.lineTo(x + 5, top + bubbleHeight);
    ctx.fill();
    ctx.restore();
  }

  function drawPlayer() {
    drawPerson(player.x, player.y, outfitColors[player.outfit], "YOU", 10);
    if (player.speech) drawSpeechBubble(player.x, player.y, player.speech.text, player.speech.expires, "#d5a843");
  }

  function currentNPCs() {
    return peopleNearAndInside();
  }

  function peopleNearAndInside() {
    return currentInterior ? currentInterior.npcs : [
      ...people.filter(npc => Math.abs(npc.x - player.x) < 280 && Math.abs(npc.y - player.y) < 280),
      ...cops
    ];
  }

  function drawOutside() {
    const camX = player.x;
    const camY = player.y;
    ctx.save();
    ctx.translate(width / 2 - camX, height / 2 - camY);
    drawRoads(camX, camY);
    for (const building of buildingsNear(camX, camY, 2)) drawBuilding(building);
    const minGX = Math.floor((camX - width / 2) / CELL) - 1;
    const maxGX = Math.ceil((camX + width / 2) / CELL) + 1;
    const minGY = Math.floor((camY - height / 2) / CELL) - 1;
    const maxGY = Math.ceil((camY + height / 2) / CELL) + 1;
    for (let gx = minGX; gx <= maxGX; gx++) {
      for (let gy = minGY; gy <= maxGY; gy++) {
        for (let i = 0; i < 2; i++) {
          drawCar(carAt(gx, gy, "h", i));
          drawCar(carAt(gx, gy, "v", i));
        }
      }
    }
    for (const npc of people) {
      if (!npc.alive) continue;
      const walking = Math.sin(elapsed * 1.6 + npc.phase) * 5;
      const color = npc.type === "criminal" ? "#7f4772" : npc.color;
      if (npc.type === "dog" || npc.type === "cat") drawAnimal(npc.x + walking, npc.y, npc.type);
      else drawPerson(npc.x + walking, npc.y, color, npc.type === "criminal" ? "Rook · crew" : npc.type === "student" ? "student" : "");
      if (npc.speech) drawSpeechBubble(npc.x + walking, npc.y, npc.speech.text, npc.speech.expires, "#77a7b6");
    }
    for (const cop of cops) drawPerson(cop.x, cop.y, "#5579b1", "POLICE", 10);
    if (player.vehicle) {
      const vehicle = player.vehicleMode ? { ...player.vehicle, x: player.x, y: player.y } : player.vehicle;
      drawCar({ x: vehicle.x, y: vehicle.y, axis: "h", color: vehicle.color });
      ctx.fillStyle = "#f4f1e4";
      ctx.font = "9px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(player.vehicleMode ? "YOU · DRIVING" : player.vehicle.model, vehicle.x, vehicle.y - 17);
    }
    if (deathCache && elapsed < deathCache.expires) {
      ctx.fillStyle = "#eacb68";
      ctx.beginPath(); ctx.arc(deathCache.x, deathCache.y, 13 + Math.sin(elapsed * 5) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#17231e"; ctx.font = "bold 12px 'DM Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("!", deathCache.x, deathCache.y + 4);
    }
    if (!player.vehicleMode) drawPlayer();
    drawBullets();
    ctx.restore();
  }

  function drawInterior() {
    const camX = player.x, camY = player.y;
    const building = currentInterior.building;
    const highRise = isHighRise(building);
    const inUnit = currentInterior.area === "unit";
    ctx.save();
    ctx.translate(width / 2 - camX, height / 2 - camY);
    ctx.fillStyle = "#192721";
    ctx.fillRect(-800, -800, 1600, 1600);
    ctx.fillStyle = currentInterior.palette.floor;
    ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = "#f3e5c4";
    ctx.fillRect(0, 0, 800, 38);
    ctx.fillRect(0, 562, 800, 38);
    ctx.fillRect(0, 0, 38, 600);
    ctx.fillRect(762, 0, 38, 600);
    ctx.fillStyle = "#3e4d43";
    ctx.font = "600 15px 'DM Sans', sans-serif"; ctx.textAlign = "center";
    const location = inUnit ? currentInterior.unitName : currentInterior.area === "lobby" ? "LOBBY" : `FLOOR ${currentInterior.floor}`;
    ctx.fillText(highRise ? `${building.name} · ${location}` : building.name, 400, 25);
    if (!highRise || inUnit) {
      ctx.fillStyle = currentInterior.palette.accent;
      for (let i = 0; i < 5; i++) {
        const fx = 100 + (i % 3) * 225;
        const fy = 130 + Math.floor(i / 3) * 150;
        roundedRect(fx, fy, 145, 55, 8, currentInterior.palette.furniture);
        ctx.fillStyle = "#ffffff22"; ctx.fillRect(fx + 10, fy + 9, 125, 3);
        ctx.fillStyle = currentInterior.palette.accent;
      }
    }
    if (highRise && currentInterior.area === "lobby") {
      roundedRect(225, 125, 350, 78, 9, "#746b62");
      roundedRect(238, 133, 324, 58, 6, "#a8957d");
      ctx.fillStyle = "#e7d9bb"; ctx.fillRect(255, 146, 120, 25);
      ctx.fillStyle = "#695e57"; ctx.font = "12px 'DM Sans', sans-serif"; ctx.fillText(building.type === "hotel" ? "GUEST RECEPTION" : "LOBBY DESK", 315, 163);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? "#9e8363" : "#b39b78";
        ctx.fillRect(110 + i * 24, 240, 18, 38);
        ctx.fillStyle = "#e5d7bb"; ctx.fillRect(113 + i * 24, 244, 12, 4);
      }
      ctx.fillStyle = "#a58b69";
      ctx.fillRect(625, 195, 115, 210);
      ctx.fillStyle = "#665745";
      for (let i = 0; i < 8; i++) ctx.fillRect(632, 202 + i * 25, 100, 4);
      ctx.fillStyle = "#f4e3bf"; ctx.font = "10px 'DM Mono', monospace"; ctx.fillText("UP · E", 682, 190);
    } else if (highRise && currentInterior.area === "floor") {
      roundedRect(95, 205, 535, 205, 8, building.type === "hotel" ? "#8f7e82" : "#9b8b79");
      for (const doorX of [185, 390]) {
        roundedRect(doorX, 223, 92, 75, 4, "#6a594b");
        ctx.fillStyle = "#9c8364"; ctx.fillRect(doorX + 7, 230, 78, 63);
        ctx.fillStyle = "#d8bd79"; ctx.beginPath(); ctx.arc(doorX + 73, 263, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#f4e3bf"; ctx.font = "10px 'DM Mono', monospace";
      ctx.fillText("4A", 231, 316); ctx.fillText("4B", 437, 316);
      ctx.fillStyle = "#a58b69"; ctx.fillRect(625, 195, 115, 210);
      ctx.fillStyle = "#665745";
      for (let i = 0; i < 8; i++) ctx.fillRect(632, 202 + i * 25, 100, 4);
      ctx.fillStyle = "#f4e3bf";
      ctx.fillText("UP · E", 682, 190);
      ctx.fillText("DOWN · E", 682, 430);
    } else if (inUnit) {
      ctx.fillStyle = "#c4ab85"; ctx.fillRect(80, 410, 640, 12);
      roundedRect(185, 170, 190, 80, 14, "#77816c");
      roundedRect(190, 158, 85, 38, 12, "#8d9a83");
      roundedRect(430, 175, 140, 62, 9, "#8a694e");
      ctx.fillStyle = "#e0d0b1"; ctx.fillRect(445, 183, 110, 43);
      ctx.fillStyle = "#80745f"; ctx.fillRect(112, 90, 160, 45);
      ctx.fillStyle = "#d2c3a6"; ctx.fillRect(123, 98, 138, 29);
      ctx.fillStyle = "#826b59"; ctx.fillRect(130, 320, 95, 82);
      ctx.fillStyle = "#d9cdb7"; ctx.fillRect(136, 326, 83, 68);
      ctx.fillStyle = "#84745f"; ctx.font = "10px 'DM Mono', monospace"; ctx.fillText("LIVING ROOM", 400, 450);
    }
    if (building.type === "school") {
      roundedRect(270, 75, 260, 28, 5, "#59846a");
      ctx.fillStyle = "#f4eacb"; ctx.font = "12px 'DM Sans', sans-serif"; ctx.fillText("TODAY IS A GOOD DAY TO LEARN", 400, 94);
    }
    if (building.type === "hospital") {
      ctx.fillStyle = "#d87568"; ctx.fillRect(390, 52, 20, 42); ctx.fillRect(379, 63, 42, 20);
    }
    if (building.type === "museum") {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = currentInterior.palette.furniture;
        ctx.fillRect(170 + i * 150, 175, 95, 78);
        ctx.fillStyle = "#e1c978";
        ctx.fillRect(183 + i * 150, 187, 69, 45);
        ctx.fillStyle = "#f5f0db";
        ctx.font = "10px 'DM Sans', sans-serif";
        ctx.fillText(["OLD CITY", "LOCAL ART", "NATURAL WORLD", "COMMUNITY"][i], 217 + i * 150, 245);
      }
    }
    if (building.type === "zoo") {
      for (let i = 0; i < 2; i++) {
        roundedRect(130 + i * 340, 140, 215, 155, 12, "#799c68");
        ctx.strokeStyle = "#ded5b5"; ctx.lineWidth = 4;
        for (let x = 145 + i * 340; x < 340 + i * 340; x += 32) {
          ctx.beginPath(); ctx.moveTo(x, 145); ctx.lineTo(x, 290); ctx.stroke();
        }
        drawAnimal(238 + i * 340, 220, i ? "cat" : "dog");
      }
    }
    ctx.fillStyle = "#b47c53"; ctx.fillRect(340, 553, 120, 25);
    ctx.fillStyle = "#f1dbad"; ctx.font = "10px 'DM Mono', monospace";
    ctx.fillText(inUnit ? "LEAVE · E" : highRise && currentInterior.area === "floor" ? "USE STAIRS · E" : "EXIT · E", 400, 569);
    for (const npc of currentInterior.npcs) {
      if (!npc.alive) continue;
      if (npc.role === "animal") {
        drawAnimal(npc.x, npc.y, npc.species);
        continue;
      }
      const tint = npc.role === "student" ? "#e5be54" : npc.role === "police" ? "#5579b1" : npc.role === "criminal" ? "#8c5a77" : "#7eaa8a";
      drawPerson(npc.x, npc.y, tint, `${npc.name} · ${npc.role}`, npc.role === "student" ? 8 : 10);
      if (npc.speech) drawSpeechBubble(npc.x, npc.y, npc.speech.text, npc.speech.expires, "#77a7b6");
    }
    drawPlayer();
    drawBullets();
    ctx.restore();
  }

  function isVisibleToPolice(cop) {
    const distance = Math.hypot(cop.x - player.x, cop.y - player.y);
    return distance < 310;
  }

  function updatePolice(dt) {
    if (player.wanted > 0) {
      policeTimer -= dt;
      if (policeTimer <= 0 && cops.length < player.wanted + 1) {
        const angle = Math.random() * Math.PI * 2;
        cops.push({
          x: player.x + Math.cos(angle) * 290, y: player.y + Math.sin(angle) * 290,
          alive: true, health: 100, isCop: true, role: "police", name: "Officer", attackCooldown: 1
        });
        policeTimer = 4;
      }
    }
    for (const cop of cops) {
      const dx = player.x - cop.x, dy = player.y - cop.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (player.wanted && !currentInterior) {
        cop.x += dx / distance * 102 * dt;
        cop.y += dy / distance * 102 * dt;
        cop.attackCooldown -= dt;
        if (distance < 360 && cop.attackCooldown <= 0) {
          bullets.push({ x: cop.x, y: cop.y, vx: dx / distance * 360, vy: dy / distance * 360, life: 1.2, team: "police" });
          cop.attackCooldown = 1.05;
        }
      }
      if (distance < 28 && hitCooldown <= 0) arrest();
    }
    cops = cops.filter(cop => cop.alive && Math.hypot(cop.x - player.x, cop.y - player.y) < 800);
  }

  function arrest() {
    player.wanted = Math.max(0, player.wanted - 1);
    player.cash = Math.max(0, player.cash - Math.min(50, player.cash));
    player.health = Math.max(45, player.health);
    player.inventory = player.inventory.filter(item => !["Handgun", "Pocket knife", "Ammo"].includes(item));
    cops = [];
    bullets = bullets.filter(bullet => bullet.team !== "police");
    currentInterior = null;
    player.vehicleMode = false;
    player.x = SPAWN_POSITION.x; player.y = SPAWN_POSITION.y;
    hitCooldown = 1.5;
    toast("The police caught you. You paid a fine and lost your contraband.");
    updateUI();
  }

  function update(dt) {
    elapsed += dt;
    if (hitCooldown > 0) hitCooldown -= dt;
    if (!dialog.classList.contains("hidden")) return;
    if (deathCache && elapsed >= deathCache.expires) {
      deathCache = null;
      toast("Your dropped items have been lost.");
    }
    let dx = 0, dy = 0;
    if (keys.has("w") || keys.has("arrowup")) dy--;
    if (keys.has("s") || keys.has("arrowdown")) dy++;
    if (keys.has("a") || keys.has("arrowleft")) dx--;
    if (keys.has("d") || keys.has("arrowright")) dx++;
    if (dx || dy) {
      const magnitude = Math.hypot(dx, dy);
      const moveSpeed = player.vehicleMode ? 340 : player.speed;
      dx = dx / magnitude * moveSpeed * dt;
      dy = dy / magnitude * moveSpeed * dt;
      if (Math.abs(dx) > Math.abs(dy)) player.facing = dx > 0 ? "right" : "left";
      else player.facing = dy > 0 ? "down" : "up";
      if (currentInterior) {
        player.x = Math.max(53, Math.min(747, player.x + dx));
        player.y = Math.max(53, Math.min(536, player.y + dy));
      } else {
        const nextX = player.x + dx;
        const nextY = player.y + dy;
        if (!collidesWithBuilding(nextX, player.y)) player.x = nextX;
        if (!collidesWithBuilding(player.x, nextY)) player.y = nextY;
        if (!player.vehicleMode) checkCarCollision();
      }
      if (player.vehicleMode && player.vehicle) {
        player.vehicle.x = player.x;
        player.vehicle.y = player.y;
      }
    }
    peopleNear();
    updateBullets(dt);
    updateHostileNPCs(dt);
    updatePolice(dt);
    updatePhoneSMS();
    updateObjective();
    updateUI();
  }

  function shoot(targetX, targetY) {
    if (!player.inventory.includes("Handgun")) {
      toast("You need a handgun to fire. Look for an outfitters shop.");
      return;
    }
    if (player.ammo <= 0) {
      toast("Out of ammo. Buy more at an outfitters shop.");
      return;
    }
    const dx = targetX - player.x, dy = targetY - player.y;
    const distance = Math.hypot(dx, dy);
    if (!distance) return;
    player.ammo--;
    bullets.push({ x: player.x, y: player.y, vx: dx / distance * 560, vy: dy / distance * 560, life: 1.4, team: "player" });
    updateUI();
  }

  function shootForward() {
    const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [dx, dy] = directions[player.facing];
    shoot(player.x + dx * 400, player.y + dy * 400);
  }

  function isProtectedNPC(npc) {
    return npc.type === "student" || npc.role === "student" || npc.role === "animal" ||
      npc.type === "dog" || npc.type === "cat";
  }

  function updateBullets(dt) {
    for (const bullet of bullets) {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      if (bullet.life <= 0) continue;
      if (bullet.team === "police") {
        if (Math.hypot(bullet.x - player.x, bullet.y - player.y) < 12 && hitCooldown <= 0) {
          bullet.life = 0;
          damagePlayer(17, "Police fire hit you!");
        }
        continue;
      }
      const target = currentNPCs().find(npc =>
        npc.alive && !npc.isCop && !isProtectedNPC(npc) && Math.hypot(bullet.x - npc.x, bullet.y - npc.y) < 14
      );
      if (target) {
        target.health -= 55;
        target.hostile = true;
        if (target.health <= 0) target.alive = false;
        bullet.life = 0;
        player.wanted = Math.min(5, player.wanted + 1);
        cops = [];
        policeTimer = 0;
        toast(`${target.name} was hit and is fighting back. The police are looking for you!`);
        updateUI();
      }
    }
    bullets = bullets.filter(bullet => bullet.life > 0);
  }

  function updateHostileNPCs(dt) {
    for (const npc of currentNPCs()) {
      if (!npc.alive || npc.isCop || isProtectedNPC(npc)) continue;
      const police = npc.role === "police" && player.wanted > 0;
      if (!npc.hostile && !police) continue;
      const dx = player.x - npc.x, dy = player.y - npc.y;
      const distance = Math.hypot(dx, dy) || 1;
      npc.attackCooldown = Math.max(0, (npc.attackCooldown || 0) - dt);
      if (police && distance < 300 && npc.attackCooldown <= 0) {
        bullets.push({ x: npc.x, y: npc.y, vx: dx / distance * 340, vy: dy / distance * 340, life: 1, team: "police" });
        npc.attackCooldown = 1.2;
      } else if (distance < 26 && npc.attackCooldown <= 0) {
        damagePlayer(9, `${npc.name} hit you!`);
        npc.attackCooldown = 1;
      } else if (distance < 320) {
        npc.x += dx / distance * 48 * dt;
        npc.y += dy / distance * 48 * dt;
      }
    }
  }

  function damagePlayer(amount, message) {
    if (hitCooldown > 0) return;
    player.health -= player.inventory.includes("Work vest") ? amount * .55 : amount;
    hitCooldown = .65;
    toast(message);
    if (player.health <= 0) die();
    updateUI();
  }

  function collidesWithBuilding(x, y) {
    return buildingsNear(x, y, 1).some(building =>
      building.type !== "park" && x > building.x - 7 && x < building.x + building.w + 7 &&
      y > building.y - 7 && y < building.y + building.h - 18
    );
  }

  function checkCarCollision() {
    if (hitCooldown > 0) return;
    const gx = Math.floor(player.x / CELL);
    const gy = Math.floor(player.y / CELL);
    for (let x = gx - 1; x <= gx + 1; x++) for (let y = gy - 1; y <= gy + 1; y++) {
      for (let i = 0; i < 2; i++) for (const axis of ["h", "v"]) {
        const car = carAt(x, y, axis, i);
        if (Math.hypot(car.x - player.x, car.y - player.y) < 17) {
          damagePlayer(17, "A car knocked you down!");
          player.x += Math.sign(player.x - car.x || 1) * 20;
          player.y += Math.sign(player.y - car.y || 1) * 20;
          return;
        }
      }
    }
  }

  function die() {
    const cashLost = Math.min(100, Math.ceil(player.cash * .1));
    player.cash -= cashLost;
    deathCache = { x: player.x, y: player.y, items: player.inventory.slice(), expires: elapsed + 300 };
    player.inventory = [];
    player.health = 100;
    currentInterior = null;
    player.vehicleMode = false;
    player.x = SPAWN_POSITION.x; player.y = SPAWN_POSITION.y;
    cops = [];
    player.wanted = 0;
    bullets = [];
    toast(`You were knocked out and lost $${cashLost}. Your dropped items are marked for five minutes.`);
    updateUI();
  }

  function enterBuilding(building) {
    const highRise = isHighRise(building);
    currentInterior = {
      building,
      area: highRise ? "lobby" : "room",
      floor: 0,
      npcs: createInteriorNPCs(building, 0),
      palette: interiorPalette(building.type)
    };
    player.x = 400; player.y = 460;
    toast(`You entered ${building.name}.`);
    if (activeQuest && building.id === activeQuest.destinationId) completeQuest();
  }

  function openGarage(npc) {
    const options = [
      { model: "City scooter", price: 220, color: "#d8b15c" },
      { model: "Compact car", price: 520, color: "#688fa1" },
      { model: "Delivery van", price: 840, color: "#d7d2c2" }
    ];
    const actions = options.map(option => ({
      label: `${player.vehicle ? "Replace with" : "Buy"} ${option.model} · $${option.price}`,
      disabled: player.cash < option.price || player.vehicle?.model === option.model,
      run: () => {
        player.cash -= option.price;
        player.vehicleMode = false;
        player.vehicle = {
          model: option.model, color: option.color,
          x: currentInterior.building.doorX, y: currentInterior.building.doorY + 45
        };
        toast(`You own one ${option.model}. Call it any time.`);
        updateUI();
      }
    }));
    actions.push({ label: `Chat with ${npc.name}`, run: () => openChat(npc) });
    actions.push({ label: "Leave" });
    openDialog("Cityline Motors", player.vehicle
      ? `You own a ${player.vehicle.model}. Buying another replaces it; only one personal vehicle is kept at a time.`
      : "Choose one personal vehicle. It stays yours when you leave it and can be called to your location.", actions);
  }

  function toggleVehicle() {
    if (!player.vehicle) return;
    if (player.vehicleMode) {
      player.vehicleMode = false;
      toast("You parked and stepped out.");
    } else {
      player.vehicleMode = true;
      player.x = player.vehicle.x;
      player.y = player.vehicle.y;
      toast(`You're driving your ${player.vehicle.model}.`);
    }
    updateUI();
  }

  function callVehicle() {
    if (!player.vehicle) return;
    if (player.vehicleMode) {
      toggleVehicle();
      return;
    }
    if (currentInterior) {
      const building = currentInterior.building;
      player.vehicle.x = building.doorX + 35;
      player.vehicle.y = building.doorY + 28;
    } else {
      player.vehicle.x = player.x + 42;
      player.vehicle.y = player.y + 16;
    }
    toast(`Your ${player.vehicle.model} is here.`);
  }

  function useStairs(direction) {
    const interior = currentInterior;
    if (!interior || !isHighRise(interior.building)) return;
    let floor = interior.floor;
    if (direction === "up") {
      if (floor >= interior.building.floors) {
        toast("You're already on the top floor.");
        return;
      }
      floor++;
    } else {
      if (floor === 0) {
        toast("You're already in the lobby.");
        return;
      }
      floor--;
    }
    interior.floor = floor;
    interior.area = floor === 0 ? "lobby" : "floor";
    interior.npcs = createInteriorNPCs(interior.building, floor);
    player.x = 560;
    player.y = 300;
    toast(floor === 0 ? "You returned to the lobby." : `You climbed to floor ${floor}.`);
    updateObjective();
  }

  function enterApartmentUnit(npc, forced = false, method = "") {
    const interior = currentInterior;
    if (!interior || interior.building.type !== "apartment") return;
    interior.area = "unit";
    interior.unitName = `UNIT ${npc.floor}A`;
    interior.unitFloor = npc.floor;
    interior.returnArea = "floor";
    interior.npcs = createApartmentResidents(interior.building, npc.floor, forced);
    player.x = 400;
    player.y = 470;
    if (forced) {
      player.wanted = Math.min(5, player.wanted + 1);
      cops = [];
      policeTimer = 0;
      toast(`You forced entry through the ${method}. The residents called the police.`);
    } else {
      toast("You were invited inside.");
    }
    updateUI();
  }

  function createApartmentResidents(building, floor, hostile = false) {
    const names = ["Riley", "Morgan", "Jamie", "Taylor", "Casey", "Avery", "Jordan", "Quinn"];
    const first = randomFrom(hash(building.gx, building.gy, floor + 37), names);
    const second = randomFrom(hash(building.gx, building.gy, floor + 79), names.filter(name => name !== first));
    return [first, second].map((name, i) => ({
      id: `home-${building.id}-${floor}-${i}`, role: "resident", name,
      type: "adult", alive: true, health: 100, hostile, attackCooldown: 0,
      partner: i ? first : second, x: 345 + i * 95, y: 310
    }));
  }

  function requestApartmentEntry(npc) {
    if (npc.invitation) {
      openDialog(npc.name, `Sure, you can come in. ${npc.partner} is here too.`, [
        { label: "Enter the apartment", primary: true, run: () => enterApartmentUnit(npc) },
        { label: "Maybe another time" }
      ]);
      return;
    }
    const hasCrowbar = player.inventory.includes("Crowbar");
    openDialog(npc.name, "Sorry, we're not having visitors right now. You can respect their privacy or try forcing entry, which will alert the police.", [
      { label: "Pry the door with crowbar", disabled: !hasCrowbar, run: () => enterApartmentUnit(npc, true, "door") },
      { label: "Break a window with crowbar", disabled: !hasCrowbar, run: () => enterApartmentUnit(npc, true, "window") },
      { label: "Leave" }
    ]);
  }

  function rentHotelRoom() {
    const price = 45;
    if (player.cash < price) {
      toast(`A room costs $${price}.`);
      return;
    }
    player.cash -= price;
    currentInterior.area = "unit";
    currentInterior.unitName = "GUEST ROOM 204";
    currentInterior.returnArea = "lobby";
    currentInterior.npcs = [
      { id: "hotel-guest-1", role: "guest", name: "A fellow traveler", type: "adult", alive: true, health: 100, x: 340, y: 300 },
      { id: "hotel-guest-2", role: "guest", name: "A visiting musician", type: "adult", alive: true, health: 100, x: 500, y: 315 }
    ];
    player.health = 100;
    player.x = 400;
    player.y = 470;
    toast("You checked into a room, rested, and recovered your health.");
    updateUI();
  }

  function returnFromUnit() {
    const interior = currentInterior;
    if (!interior) return;
    if (interior.returnArea === "lobby") {
      interior.area = "lobby";
      interior.floor = 0;
      interior.npcs = createInteriorNPCs(interior.building, 0);
    } else {
      interior.area = "floor";
      interior.floor = interior.unitFloor;
      interior.npcs = createInteriorNPCs(interior.building, interior.unitFloor);
    }
    player.x = 400;
    player.y = 480;
    toast(interior.building.type === "hotel" ? "You returned to the lobby." : "You stepped back into the hallway.");
  }

  function isHighRise(building) {
    return ["apartment", "office", "hospital", "bank", "hotel"].includes(building.type) && building.floors > 2;
  }

  function interiorPalette(type) {
    const palettes = {
      home: ["#d8c6a2", "#a47d56", "#b6c998"], hospital: ["#d8e7e0", "#d37267", "#97beb5"],
      police: ["#cbd7d9", "#647f9a", "#95a9a9"], school: ["#d9d2b0", "#6c9c75", "#d7ad58"],
      shop: ["#d7d4b2", "#76a06c", "#e4bd6d"], weapon: ["#c9c5b5", "#797264", "#d2b865"],
      cafe: ["#ddc9ae", "#b77753", "#d89c65"], bank: ["#dad2b7", "#988857", "#c7b989"],
      office: ["#d4dedb", "#66838b", "#89aeb2"], apartment: ["#d7c6ae", "#a97c67", "#baa080"],
      library: ["#d5d9c2", "#718d72", "#b2a46f"], museum: ["#e3d6b7", "#988359", "#c5a95f"],
      zoo: ["#d1d7b1", "#78945e", "#acc471"], shelter: ["#ded1ba", "#9d8064", "#bc9a71"],
      farm: ["#ded2a6", "#9e8555", "#a9bb71"], cabin: ["#d9c39d", "#805b3d", "#bb986d"],
      electronics: ["#d2dfd8", "#66868a", "#9cc6bc"], hardware: ["#ded4bf", "#957552", "#b99b6d"],
      hotel: ["#dfd4c7", "#806d86", "#c5a67c"],
      fire: ["#d9d0b8", "#bd5e4d", "#dc9a61"],
      garage: ["#c4c6b7", "#777d75", "#a4936e"], warehouse: ["#c8c0ab", "#8d795f", "#b39b74"],
      park: ["#d8d1b3", "#639062", "#9ab976"], nightclub: ["#383343", "#826493", "#c47eb2"]
    };
    const p = palettes[type] || palettes.home;
    return { floor: p[0], furniture: p[1], accent: p[2] };
  }

  function createInteriorNPCs(building, floor = 0) {
    if (isHighRise(building)) {
      if (floor === 0) {
        const role = building.type === "apartment" ? "concierge" : building.type === "bank" ? "clerk" : "receptionist";
        const name = building.type === "hotel" ? "Nora at reception" : building.type === "apartment" ? "Building concierge" :
          building.type === "bank" ? "Bank teller" : "Lobby attendant";
        return [{ id: `i-${building.id}-lobby`, role, name, type: "adult", alive: true, health: 100, x: 400, y: 250 }];
      }
      if (building.type === "apartment") {
        const unitId = `${building.id}-${floor}-4A`;
        return createApartmentResidents(building, floor).map(npc => ({
          ...npc,
          id: `${unitId}-${npc.id.slice(-1)}`,
          x: npc.x - 45,
          y: 320,
          floor,
          unitId,
          invitation: hash(building.gx, building.gy, floor + 119) % 3 === 0
        }));
      }
      if (building.type === "hotel") {
        return ["guest", "guest"].map((role, i) => ({
          id: `i-${building.id}-${floor}-${i}`, role, name: i ? "Visiting guest" : "Hotel guest",
          type: "adult", alive: true, health: 100, x: 280 + i * 210, y: 320
        }));
      }
      const role = building.type === "bank" ? "clerk" : building.type === "hospital" ? "nurse" : "worker";
      return [0, 1].map(i => ({
        id: `i-${building.id}-${floor}-${i}`, role, name: i ? "Staff member" : "Floor attendant",
        type: "adult", alive: true, health: 100, x: 300 + i * 200, y: 320
      }));
    }
    const roles = {
      hospital: ["doctor", "nurse", "patient"], police: ["police", "neighbor"], school: ["teacher", "student", "student", "student"],
      shop: ["shopkeeper", "neighbor"], weapon: ["shopkeeper", "neighbor"], cafe: ["barista", "neighbor"],
      home: ["neighbor"], bank: ["clerk", "neighbor"], office: ["worker", "worker"], apartment: ["neighbor", "neighbor"],
      library: ["librarian", "visitor"], museum: ["curator", "visitor"], zoo: ["zookeeper", "animal", "animal"],
      shelter: ["volunteer", "neighbor"], farm: ["farmer", "courier"], cabin: ["neighbor"],
      electronics: ["shopkeeper", "customer"], hardware: ["shopkeeper", "customer"], hotel: ["receptionist", "guest"],
      fire: ["firefighter"], garage: ["mechanic", "customer"], warehouse: ["worker", "courier"],
      park: ["neighbor", "visitor"], nightclub: ["bouncer", "neighbor"]
    };
    const list = roles[building.type] || ["neighbor"];
    return list.map((role, i) => ({
      id: `i-${building.id}-${i}`, role,
      alive: true, health: 100, hostile: false, attackCooldown: 0,
      species: building.type === "zoo" ? (i === 1 ? "dog" : "cat") : "dog",
      type: role === "student" ? "student" : role === "animal" ? "animal" : "adult",
      name: role === "animal" ? (building.type === "zoo" ? (i === 1 ? "Biscuit the dog" : "Marmalade the cat") : "a friendly animal") :
        role === "shopkeeper" ? "Penny" : role === "police" ? "Officer Lee" : role === "teacher" ? "Ms. Ellis" :
        role === "doctor" ? "Dr. Chen" : role === "student" ? randomFrom(hash(building.gx, building.gy, i + 322), ["Milo", "Ivy", "Luca", "Zoe"]) : randomFrom(hash(building.gx, building.gy, i + 73), ["Robin", "Terry", "Ash", "Dani"]),
      x: 245 + (i % 3) * 155, y: 235 + Math.floor(i / 3) * 90,
      phase: i
    }));
  }

  function nearestNPC() {
    let best = null;
    let bestDistance = 48;
    for (const npc of currentNPCs()) {
      if (!npc.alive) continue;
      const distance = Math.hypot(player.x - npc.x, player.y - npc.y);
      if (distance < bestDistance) { best = npc; bestDistance = distance; }
    }
    if (!currentInterior && deathCache && elapsed < deathCache.expires && Math.hypot(player.x - deathCache.x, player.y - deathCache.y) < 44) {
      return { id: "death-cache", name: "Your dropped items", role: "cache", x: deathCache.x, y: deathCache.y };
    }
    return best;
  }

  function nearestCriminal() {
    return people.filter(npc => npc.alive && npc.type === "criminal" && Math.hypot(player.x - npc.x, player.y - npc.y) < 52)[0];
  }

  function openDialog(title, text, actions) {
    dialogTitle.textContent = title;
    dialogText.textContent = text;
    chatBox.classList.add("hidden");
    phoneMapEl.classList.add("hidden");
    phoneMapEl.replaceChildren();
    dialogActions.replaceChildren();
    for (const action of actions) {
      const button = document.createElement("button");
      button.textContent = action.label;
      if (action.primary) button.classList.add("primary");
      if (action.disabled) button.disabled = true;
      button.addEventListener("click", () => {
        if (action.close !== false) closeDialog();
        if (action.run) action.run();
      });
      dialogActions.append(button);
    }
    dialog.classList.remove("hidden");
    keys.clear();
  }

  function closeDialog() {
    dialog.classList.add("hidden");
    chatBox.classList.add("hidden");
    currentInteraction = null;
  }
  document.querySelector("#dialog-close").addEventListener("click", closeDialog);

  function interact() {
    if (player.vehicleMode) {
      toggleVehicle();
      return;
    }
    if (!currentInterior && player.vehicle && Math.hypot(player.x - player.vehicle.x, player.y - player.vehicle.y) < 48) {
      toggleVehicle();
      return;
    }
    if (currentInterior && currentInterior.area === "unit" && player.y > 493) {
      returnFromUnit();
      return;
    }
    if (currentInterior && isHighRise(currentInterior.building) && currentInterior.area !== "unit" && player.x > 620) {
      if (player.y >= 195 && player.y <= 290) {
        useStairs("up");
        return;
      }
      if (player.y >= 325 && player.y <= 410) {
        useStairs("down");
        return;
      }
    }
    const npc = nearestNPC();
    if (npc) {
      interactWithNPC(npc);
      return;
    }
    if (currentInterior) {
      if (player.y > 493) {
        if (isHighRise(currentInterior.building) && currentInterior.area === "floor") {
          toast("Use the stairwell to reach the lobby.");
          return;
        }
        const building = currentInterior.building;
        currentInterior = null;
        player.x = building.doorX;
        player.y = building.doorY + 20;
        toast("Back on the street.");
        return;
      }
      toast("Nobody close enough to talk to.");
      return;
    }
    const building = nearbyBuilding();
    if (building) {
      enterBuilding(building);
      return;
    }
    toast("Move closer to a person or a building entrance.");
  }

  function interactWithNPC(npc) {
    currentInteraction = npc;
    if (npc.role === "cache") {
      const recovered = deathCache.items.slice();
      const space = CAPACITY - player.inventory.length;
      const take = recovered.slice(0, space);
      player.inventory.push(...take);
      deathCache.items = recovered.slice(space);
      if (deathCache.items.length === 0) deathCache = null;
      toast(take.length ? `Recovered ${take.length} item${take.length === 1 ? "" : "s"}.` : "Your inventory is full.");
      updateUI();
      return;
    }
    if (npc.role === "criminal") {
      openDialog("Rook from the Juniper Crew", "The crew looks out for its own. Want in? Keep your head down and don't bring trouble to the block.", [
        { label: "Join the crew", primary: true, run: () => { if (!player.inventory.includes("Crew colors")) player.inventory.push("Crew colors"); player.cash += 20; toast("You joined the Juniper Crew. They gave you crew colors and $20."); updateUI(); } },
        { label: "Talk", run: () => openChat(npc) },
        { label: "Not today" }
      ]);
      return;
    }
    if (npc.role === "animal" || npc.type === "dog" || npc.type === "cat") {
      const isCat = npc.species === "cat" || npc.type === "cat";
      openDialog(npc.name, isCat
        ? randomFrom(hash(Math.floor(elapsed * 10), npc.x, 3), ["Mrrp. It blinks slowly and rubs against your leg.", "The cat gives your hand a polite sniff, then settles into a sunny patch.", "A tiny purr rises over the bustle of the city."])
        : randomFrom(hash(Math.floor(elapsed * 10), npc.y, 9), ["Woof! The dog wags its tail and looks ready for a walk.", "The dog sniffs your shoes, then sits patiently beside you.", "A friendly bark cuts through the traffic noise."]), [
        { label: "Give a friendly pat" }, { label: "See you later" }
      ]);
      return;
    }
    const building = currentInterior?.building;
    if (npc.role === "resident" && currentInterior?.area === "floor" && building?.type === "apartment") {
      openDialog(npc.name, `Hi. My partner ${npc.partner} and I live in unit 4A.`, [
        { label: "Ring the doorbell", primary: true, run: () => requestApartmentEntry(npc) },
        { label: "Chat", run: () => openChat(npc) },
        { label: "Leave" }
      ]);
      return;
    }
    if (npc.role === "receptionist" && building?.type === "hotel" && currentInterior?.area === "lobby") {
      openDialog(npc.name, "Welcome. A room costs $45 for the night and includes a quiet place to rest.", [
        { label: "Rent a room · $45", primary: true, disabled: player.cash < 45, run: rentHotelRoom },
        { label: "Chat", run: () => openChat(npc) },
        { label: "Maybe later" }
      ]);
      return;
    }
    if (npc.role === "mechanic" && building?.type === "garage") {
      openGarage(npc);
      return;
    }
    if (npc.role === "clerk" && building?.type === "bank") {
      openBankMenu(npc);
      return;
    }
    if (building?.type === "home" && npc.role === "neighbor") {
      openDialog(npc.name, "Welcome home. What would you like to do?", [
        { label: "Manage my house", primary: true, run: openHomeMenu },
        { label: "Chat", run: () => openChat(npc) },
        { label: "Never mind" }
      ]);
      return;
    }
    if (building && ["shop", "weapon", "electronics", "hardware"].includes(building.type) && npc.role === "shopkeeper") {
      openShop(building.type, npc);
      return;
    }
    if (activeQuest && building && activeQuest.destinationId === building.id) {
      completeQuest();
      return;
    }
    if (activeQuest) {
      const actions = [{ label: "Got it" }];
      if (!isProtectedNPC(npc)) actions.push({ label: "Chat", run: () => openChat(npc) });
      openDialog(npc.name, `I'm ${npc.name}. ${activeQuest.description} Your delivery is for ${buildingById(activeQuest.destinationId).name}.`, [
        ...actions,
        ...(!isProtectedNPC(npc) ? [{ label: "Share your number", disabled: !player.phone, run: () => shareNumber(npc) }] : [])
      ]);
      return;
    }
    const lines = {
      student: ["School's out soon! I'd love a snack from the corner store.", "Our class is making a tiny model of the whole neighborhood.", "I saw a dog by the park on my way here."],
      teacher: ["These kids are bright. You wouldn't believe their science projects.", "We're collecting books for the library this week.", "I always take Juniper Street on the way home."],
      doctor: ["Remember to look both ways before crossing. Traffic is busy today.", "The clinic's community room is open to everyone.", "A little rest and water can go a long way."],
      nurse: ["It's a busy day, but we're here for the neighborhood.", "The park is a good place to get some fresh air.", "Take care of yourself out there."],
      police: ["Keep your eyes open around the busy intersections.", "It's a quiet shift so far. Let's keep it that way.", "The community meeting is at the library tonight."],
      shopkeeper: ["Fresh deliveries just came in. Take a look around.", "Business is better when people look out for one another.", "The old museum has a great exhibit this month."],
      curator: ["The museum is full of little stories about this city.", "That painting was made by an artist who lived two blocks away.", "The natural history gallery is just past the big columns."],
      zookeeper: ["Every animal here has a name and a favorite snack.", "The little zoo is open all year. Please be kind to the animals.", "Biscuit and Marmalade are the friendliest residents."],
      librarian: ["There's a book for every kind of adventure.", "The reading club meets after school on Thursdays.", "Feel free to stay as long as you like."],
      neighbor: ["The morning market has the best peaches.", "There's always something new happening on this block.", "I heard the community garden could use another pair of hands."]
    };
    const line = randomFrom(hash(Math.floor(elapsed * 10), npc.x, npc.y), lines[npc.role] || lines.neighbor);
    const actions = isProtectedNPC(npc)
      ? [
        { label: "Ask what they're learning", primary: true, run: () => openDialog(npc.name, "We're learning about the neighborhood and all the people who make it special!", [{ label: "That's cool" }]) },
        {
        label: "Tell a silly joke",
        run: () => openDialog(npc.name,
          randomFrom(hash(Math.floor(elapsed * 10), npc.x, 101), [
            "Why did the math book look worried? It had too many problems! The student laughs.",
            "Why did the pencil get promoted? It had a good point! The student grins.",
            "Why was the history book so calm? It knew how the story ended! The student giggles."
          ]),
          [{ label: "Glad you liked it" }])
        },
        { label: "Say goodbye" }
      ]
      : [
        { label: "Ask about a job", primary: true, run: () => startQuest(npc.name) },
        { label: "Share your number", disabled: !player.phone, run: () => shareNumber(npc) },
        { label: "Chat", run: () => openChat(npc) },
        { label: "Just saying hi" }
      ];
    openDialog(npc.name, activeQuest
      ? `${line} ${activeQuest.description} Your delivery is for ${buildingById(activeQuest.destinationId).name}.`
      : line, actions);
  }

  function makeQuest(giver) {
    const options = buildingsNear(player.x, player.y, 5).filter(building =>
      ["hospital", "school", "shop", "cafe", "library", "fire", "museum", "zoo"].includes(building.type) &&
      Math.hypot(building.doorX - player.x, building.doorY - player.y) > 400
    );
    if (!options.length) return null;
    const destination = options[hash(Math.floor(player.x / CELL), Math.floor(player.y / CELL), Math.floor(elapsed * 10)) % options.length];
    const packageName = randomFrom(hash(destination.gx, destination.gy, 42), ["a parcel", "a lunch bag", "a folder of papers", "a box of supplies"]);
    return {
      giver, destinationId: destination.id, type: destination.type,
      description: `Deliver ${packageName} to a ${destination.type}.`,
      reward: 90 + hash(destination.gx, destination.gy, 81) % 90
    };
  }

  function startQuest(giver) {
    if (player.inventory.length >= CAPACITY) {
      toast("Make room in your inventory before taking a delivery.");
      return;
    }
    const quest = makeQuest(giver);
    if (!quest) {
      toast("There are no delivery jobs nearby right now.");
      return;
    }
    player.inventory.push("Sealed delivery");
    activeQuest = quest;
    toast(`${giver} gave you a delivery. Check the objective for the address.`);
    updateUI();
  }

  function shareNumber(npc) {
    if (!player.phone) {
      toast("Get a phone at an electronics shop first.");
      return;
    }
    if (npc.type === "student" || npc.role === "student" || npc.role === "animal") {
      toast("You can only share your number with adult contacts.");
      return;
    }
    if (contacts.some(contact => contact.id === npc.id)) {
      toast(`${npc.name} already has your number.`);
      return;
    }
    const suffix = 100 + hash(Math.floor(elapsed * 10), contacts.length, 31) % 900;
    contacts.push({ id: npc.id, name: npc.name, number: `555-${suffix}-${1000 + hash(contacts.length, suffix, 9) % 9000}` });
    npc.hasYourNumber = true;
    phoneNextTextAt = elapsed + 14;
    toast(`You shared your number with ${npc.name}.`);
    updateUI();
  }

  function completeQuest() {
    if (!activeQuest) return;
    const reward = activeQuest.reward;
    const building = buildingById(activeQuest.destinationId);
    player.inventory = player.inventory.filter(item => item !== "Sealed delivery");
    player.cash += reward;
    activeQuest = null;
    if (!player.homeUnlocked) {
      player.homeUnlocked = true;
      toast(`Delivery complete! You earned $${reward}. House teleport unlocked!`);
    } else {
      toast(`Delivery complete at ${building.name}! You earned $${reward}.`);
    }
    updateUI();
  }

  function openShop(weaponShop, npc) {
    const items = weaponShop === "weapon"
      ? ["Pocket knife", "Handgun", "Ammo", "Work vest", "First aid kit"]
      : weaponShop === "electronics" ? ["Phone"]
      : weaponShop === "hardware" ? ["Crowbar"] : ["First aid kit", "Work vest"];
    const buttons = items.map(item => ({
      label: `${item} · $${ITEM_PRICE[item]}`,
      disabled: player.cash < ITEM_PRICE[item] || (item === "Phone" && player.phone) ||
        (!["Ammo", "Phone"].includes(item) && player.inventory.length >= CAPACITY),
      run: () => buy(item)
    }));
    buttons.push({ label: "Leave shop" });
    const shopName = weaponShop === "weapon" ? "Iron & Oak Outfitters" :
      weaponShop === "electronics" ? "Signal & Circuit" :
      weaponShop === "hardware" ? "Toolbox Supply" : "Corner store";
    const description = weaponShop === "weapon"
      ? "Everyday street supplies. Eight inventory slots, so choose what you carry."
      : weaponShop === "electronics" ? "Get a phone to share your number, receive optional job texts, and use the city map."
      : weaponShop === "hardware" ? "Handy tools for fixing things around the neighborhood."
      : "Snacks, first aid, and practical gear for the neighborhood.";
    if (npc && ["shop", "weapon"].includes(weaponShop)) {
      buttons.push({
        label: "Rob the store",
        disabled: robbedBuildings.has(currentInterior.building.id) ||
          (!player.inventory.includes("Handgun") && !player.inventory.includes("Crowbar")),
        run: () => robBusiness(npc, false)
      });
    }
    if (npc) buttons.push({ label: `Chat with ${npc.name}`, run: () => openChat(npc) });
    openDialog(shopName, description, buttons);
  }

  function openBankMenu(npc) {
    const building = currentInterior.building;
    openDialog(npc.name, "Welcome to the neighborhood branch. How can I help?", [
      {
        label: "Rob the bank",
        primary: true,
        disabled: robbedBuildings.has(building.id) ||
          (!player.inventory.includes("Handgun") && !player.inventory.includes("Crowbar")),
        run: () => robBusiness(npc, true)
      },
      { label: "Chat", run: () => openChat(npc) },
      { label: "Leave" }
    ]);
  }

  function robBusiness(npc, isBank) {
    const building = currentInterior?.building;
    if (!building || robbedBuildings.has(building.id)) {
      toast("There's nothing left to take here.");
      return;
    }
    const reward = isBank ? 320 + hash(building.gx, building.gy, 63) % 380 : 65 + hash(building.gx, building.gy, 29) % 85;
    robbedBuildings.add(building.id);
    player.cash += reward;
    player.wanted = Math.min(5, player.wanted + (isBank ? 3 : 2));
    npc.hostile = true;
    cops = [];
    policeTimer = 0;
    toast(`You took $${reward}. An alarm brought the police.`);
    updateUI();
  }

  function openChat(npc) {
    if (isProtectedNPC(npc)) {
      toast("Choose a friendly preset conversation with this character.");
      return;
    }
    currentInteraction = npc;
    openDialog(`Chat with ${npc.name}`, "Your message will appear as a speech bubble. This local chat does not leave the game.", [
      { label: "Cancel" }
    ]);
    chatBox.classList.remove("hidden");
    chatInput.value = "";
    chatInput.focus();
  }

  function chatReply(npc, message) {
    const text = message.toLowerCase();
    if (/\b(hello|hi|hey)\b/.test(text)) return `Hey, good to see you!`;
    if (/\b(job|work|quest|delivery)\b/.test(text)) return "There are always neighbors who could use a hand. Check your phone for offers.";
    if (/\b(city|street|area|map)\b/.test(text)) return "This neighborhood has a lot of little stories. Take your time exploring.";
    if (/\b(help|thanks|thank you)\b/.test(text)) return "Anytime. People around here look out for one another.";
    return randomFrom(hash(Math.floor(elapsed * 10), npc.x, npc.y + 13), [
      "That's interesting. What else have you been up to?",
      "I hear you. This city is full of surprises.",
      "Thanks for stopping to talk. Have a good one!"
    ]);
  }

  chatBox.addEventListener("submit", event => {
    event.preventDefault();
    const npc = currentInteraction;
    const message = chatInput.value.trim();
    if (!npc || isProtectedNPC(npc) || !message) return;
    player.speech = { text: message, expires: elapsed + 5 };
    npc.speech = { text: chatReply(npc, message), expires: elapsed + 5 };
    closeDialog();
  });

  function buy(item) {
    const price = ITEM_PRICE[item];
    if (player.cash < price) { toast("Not enough cash."); return; }
    if (!["Ammo", "Phone"].includes(item) && player.inventory.length >= CAPACITY) { toast("Your inventory is full."); return; }
    player.cash -= price;
    if (item === "Ammo") {
      player.ammo += 12;
      toast("Bought 12 rounds.");
    } else if (item === "Phone") {
      player.phone = true;
      player.phoneNumber = `555-${100 + hash(Math.floor(elapsed * 10), player.cash, 41) % 900}-${1000 + hash(player.cash, Math.floor(elapsed), 23) % 9000}`;
      phoneNextTextAt = elapsed + 14;
      toast(`Phone purchased. Your number is ${player.phoneNumber}.`);
    } else {
      player.inventory.push(item);
      if (item === "Handgun" && player.ammo === 0) player.ammo = 8;
      toast(`Bought ${item}.`);
    }
    updateUI();
  }

  function openInventory() {
    const items = player.inventory.length ? player.inventory.map((item, index) => `${index + 1}. ${item}`).join(", ") : "Nothing yet.";
    openDialog(`Inventory · ${player.inventory.length}/${CAPACITY}`, `${items} · Ammo: ${player.ammo}`, [
      { label: "Use first aid kit", disabled: !player.inventory.includes("First aid kit") || player.health >= 100,
        run: () => { const index = player.inventory.indexOf("First aid kit"); if (index >= 0) { player.inventory.splice(index, 1); player.health = Math.min(100, player.health + 45); toast("You patched yourself up."); updateUI(); } } },
      { label: "Store everything at home", disabled: !currentInterior || currentInterior.building.type !== "home" || player.inventory.length === 0,
        run: () => { player.home.storage.push(...player.inventory); player.inventory = []; toast("Items stored safely at home."); updateUI(); } },
      { label: "Close" }
    ]);
  }

  function updatePhoneSMS() {
    if (!player.phone || !contacts.length || activeQuest) return;
    if (messages.some(message => !message.accepted && !message.declined)) return;
    if (elapsed < phoneNextTextAt) return;
    const contact = contacts[hash(Math.floor(elapsed), contacts.length, 73) % contacts.length];
    const quest = makeQuest(contact.name);
    phoneNextTextAt = elapsed + 42;
    if (!quest) return;
    const destination = buildingById(quest.destinationId);
    messages.push({
      from: contact.name,
      number: contact.number,
      text: `Hey, could you help me out? ${quest.description} I can pay $${quest.reward}.`,
      destination: destination.name,
      quest,
      accepted: false,
      declined: false
    });
    toast(`New text from ${contact.name}.`);
  }

  function openPhone() {
    if (!player.phone) {
      toast("Buy a phone at an electronics shop to use texts and maps.");
      return;
    }
    const unread = messages.filter(message => !message.accepted && !message.declined).length;
    openDialog("Your phone", `${player.phoneNumber} · ${contacts.length} contacts · ${unread} new job offer${unread === 1 ? "" : "s"}.`, [
      { label: `Messages · ${messages.length}`, primary: unread > 0, run: openMessages },
      { label: "City map / GPS", run: openPhoneMap },
      { label: "Contacts", run: openContacts },
      { label: "Close" }
    ]);
  }

  function openContacts() {
    const text = contacts.length
      ? contacts.map(contact => `${contact.name} · ${contact.number}`).join("\n")
      : "No contacts yet. Talk with an adult NPC and share your number to add them.";
    openDialog("Phone contacts", text, [
      { label: "Back to phone", run: openPhone },
      { label: "Close" }
    ]);
  }

  function openMessages() {
    const text = messages.length
      ? messages.slice().reverse().map(message => `${message.from} · ${message.number}\n${message.text}${message.destination ? `\nDestination: ${message.destination}` : ""}${message.accepted ? "\nAccepted" : message.declined ? "\nDeclined" : ""}`).join("\n\n")
      : "No texts yet. Share your number with neighbors to hear about optional jobs.";
    const offer = messages.find(message => !message.accepted && !message.declined);
    const actions = [];
    if (offer) {
      actions.push({
        label: "Accept delivery",
        primary: true,
        disabled: !!activeQuest || player.inventory.length >= CAPACITY,
        run: () => {
          if (activeQuest || player.inventory.length >= CAPACITY) return;
          player.inventory.push("Sealed delivery");
          activeQuest = offer.quest;
          offer.accepted = true;
          toast("Delivery accepted by text. Follow the GPS on your phone.");
          updateUI();
        }
      });
      actions.push({ label: "Decline offer", run: () => { offer.declined = true; } });
    }
    actions.push({ label: "Back to phone", run: openPhone });
    openDialog("Messages", text, actions);
  }

  function openPhoneMap() {
    const destination = activeQuest ? buildingById(activeQuest.destinationId) : null;
    const centerX = destination ? destination.gx : Math.floor(player.x / CELL);
    const centerY = destination ? destination.gy : Math.floor(player.y / CELL);
    const playerX = Math.floor(player.x / CELL);
    const playerY = Math.floor(player.y / CELL);
    const directions = destination
      ? `${Math.round(Math.hypot(destination.doorX - player.x, destination.doorY - player.y))} m away · ${destination.district}`
      : `${getDistrictForBlock(playerX, playerY)} · Block ${playerX}, ${playerY}`;
    openDialog(destination ? `GPS · ${destination.name}` : "City map · your area", destination
      ? `${activeQuest.description} ${directions}.`
      : `You are here: ${directions}. Accept a delivery to get directions to its destination.`, [
      { label: "Back to phone", run: openPhone },
      { label: "Close" }
    ]);
    phoneMapEl.classList.remove("hidden");
    for (let row = -2; row <= 2; row++) {
      for (let col = -2; col <= 2; col++) {
        const gx = centerX + col, gy = centerY + row;
        const cell = document.createElement("div");
        const isCurrent = gx === playerX && gy === playerY;
        const isDestination = destination && gx === destination.gx && gy === destination.gy;
        cell.className = `phone-map-cell${isCurrent ? " current" : ""}${isDestination ? " destination" : ""}`;
        cell.textContent = isDestination ? "★" : isCurrent ? "YOU" : randomFrom(hash(gx, gy, 22), ["·", "·", "··"]);
        cell.title = `${getDistrictForBlock(gx, gy)} · Block ${gx}, ${gy}`;
        phoneMapEl.append(cell);
      }
    }
  }

  function openHomeMenu() {
    const house = player.home;
    const upgrades = [
      { label: `Expand home · $${house.size * 160}`, price: house.size * 160, apply: () => house.size++ },
      { label: `Change paint · $45`, price: 45, apply: () => house.color = (house.color + 1) % 3 },
      { label: `Add furniture · $75`, price: 75, apply: () => house.furniture++ }
    ];
    const actions = upgrades.map(item => ({
      label: item.label, disabled: player.cash < item.price, close: false,
      run: () => {
        if (player.cash < item.price) { toast("Not enough cash."); return; }
        player.cash -= item.price; item.apply();
        toast("Your home got a little nicer."); updateUI(); openHomeMenu();
      }
    }));
    actions.push({
      label: `Take items from storage · ${house.storage.length}`,
      disabled: house.storage.length === 0 || player.inventory.length >= CAPACITY,
      close: false,
      run: () => {
        const count = Math.min(house.storage.length, CAPACITY - player.inventory.length);
        player.inventory.push(...house.storage.splice(0, count));
        toast(`Retrieved ${count} item${count === 1 ? "" : "s"} from storage.`);
        updateUI(); openHomeMenu();
      }
    });
    actions.push({ label: "Store inventory (free)", disabled: player.inventory.length === 0, close: false, run: () => {
      house.storage.push(...player.inventory); player.inventory = []; updateUI(); toast("Items stored safely at home."); openHomeMenu();
    } });
    actions.push({ label: "Leave home" });
    openDialog("Your little house", `A safe place to rest. ${house.size} room${house.size === 1 ? "" : "s"} · ${house.furniture} furniture upgrade${house.furniture === 1 ? "" : "s"} · ${house.storage.length} stored items.`, actions);
  }

  function commitCrime() {
    const criminal = nearestCriminal();
    if (criminal) {
      openDialog("Juniper Crew", "Rook nods toward a nearby shop. A quick snatch could make you some cash, but the police will notice.", [
        { label: "Rob the corner store", primary: true, run: () => {
          player.cash += 35 + (hash(Math.floor(player.x), Math.floor(player.y), Math.floor(elapsed)) % 35);
          player.wanted = Math.min(5, player.wanted + 1);
          cops = [];
          policeTimer = 0;
          toast("You grabbed some cash. The police are looking for you!");
          updateUI();
        } },
        { label: "Walk away" }
      ]);
    } else {
      toast("Get close to a crew member first if you want to cause trouble.");
    }
  }

  function joinCrewOutfit() {
    if (player.inventory.includes("Crew colors") && player.wanted) {
      const watching = cops.some(isVisibleToPolice);
      if (watching) {
        toast("A police officer can see you. Get out of sight before changing.");
        return;
      }
      player.wanted = 0;
      cops = [];
      toast("You changed into crew colors while out of sight. They lost you.");
      updateUI();
      return;
    }
    player.outfit = (player.outfit + 1) % outfitColors.length;
    toast(`Changed into your ${outfitNames[player.outfit]}.`);
  }

  function teleportHome() {
    if (!player.homeUnlocked) return;
    closeDialog();
    currentInterior = null;
    player.vehicleMode = false;
    const home = getBuilding(0, 0, 0);
    player.x = home.doorX;
    player.y = home.doorY + 30;
    toast("You made it home.");
  }

  function updateObjective() {
    if (currentInterior) {
      objectiveTitleEl.textContent = currentInterior.building.name;
      if (isHighRise(currentInterior.building)) {
        objectiveDetailEl.textContent = currentInterior.area === "lobby"
          ? "Lobby · use the east stairwell to go up, or press E by the street exit."
          : currentInterior.area === "unit"
            ? `${currentInterior.unitName} · press E by the bottom door to leave.`
            : `Floor ${currentInterior.floor} · use the east stairwell to change floors.`;
      } else {
        objectiveDetailEl.textContent = "Talk to someone, look around, or press E by the exit.";
      }
    } else if (activeQuest) {
      const destination = buildingById(activeQuest.destinationId);
      objectiveTitleEl.textContent = `Deliver to ${destination.name}`;
      const dx = Math.round(destination.doorX - player.x), dy = Math.round(destination.doorY - player.y);
      objectiveDetailEl.textContent = `${activeQuest.description} ${Math.round(Math.hypot(dx, dy))} m away · ${dx >= 0 ? "east" : "west"} ${Math.abs(dx)} / ${dy >= 0 ? "south" : "north"} ${Math.abs(dy)}`;
    } else if (!player.homeUnlocked) {
      objectiveTitleEl.textContent = "Find someone to talk to";
      objectiveDetailEl.textContent = "Walk up to a person and press E to ask about work.";
    } else {
      objectiveTitleEl.textContent = "Your city, your story";
      objectiveDetailEl.textContent = "Explore, find shops, help neighbors, and make the house yours.";
    }
    const bx = Math.floor(player.x / CELL), by = Math.floor(player.y / CELL);
    districtEl.textContent = `${currentInterior ? currentInterior.building.type.toUpperCase() : getDistrictForBlock(bx, by).toUpperCase()} · ${randomFrom(hash(bx, by), STREET_NAMES).toUpperCase()} · BLOCK ${bx}, ${by}`;
  }

  function updateUI() {
    cashEl.textContent = `💵 $${player.cash}`;
    healthEl.textContent = `♥ ${Math.max(0, Math.round(player.health))}`;
    wantedEl.textContent = `${"★".repeat(player.wanted)}${"☆".repeat(5 - player.wanted)}`;
    inventoryCountEl.textContent = `${player.inventory.length}/${CAPACITY}`;
    const homeButton = document.querySelector("#home-button");
    homeButton.disabled = !player.homeUnlocked;
    homeButton.querySelector("span").textContent = player.homeUnlocked ? "Go home" : "House locked";
    const phoneButton = document.querySelector("#phone-button");
    phoneButton.disabled = !player.phone;
    phoneButton.querySelector("span").textContent = player.phone ? "Phone" : "Phone needed";
    const vehicleButton = document.querySelector("#vehicle-button");
    vehicleButton.disabled = !player.vehicle;
    vehicleButton.querySelector("span").textContent = player.vehicle
      ? player.vehicleMode ? "Exit vehicle" : `Call ${player.vehicle.model}`
      : "No vehicle";
  }

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 2600);
  }

  function frame(now) {
    const dt = Math.min(.04, (now - lastTime) / 1000 || 0);
    lastTime = now;
    update(dt);
    ctx.clearRect(0, 0, width, height);
    if (currentInterior) drawInterior();
    else drawOutside();
    requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (!dialog.classList.contains("hidden")) {
      if (key === "escape") {
        closeDialog();
        return;
      }
      const isMovementKey = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key);
      if (!isMovementKey || event.target === chatInput) return;
      closeDialog();
    }
    keys.add(key);
    if (event.repeat) return;
    if (key === "e") interact();
    if (key === "g") joinCrewOutfit();
    if (key === "q") commitCrime();
    if (key === "i") openInventory();
    if (key === " ") shootForward();
  });
  window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());
  document.querySelector("#inventory-button").addEventListener("click", openInventory);
  document.querySelector("#home-button").addEventListener("click", teleportHome);
  document.querySelector("#phone-button").addEventListener("click", openPhone);
  document.querySelector("#vehicle-button").addEventListener("click", callVehicle);
  canvas.addEventListener("pointerdown", event => {
    if (!dialog.classList.contains("hidden")) return;
    shoot(player.x + event.clientX - width / 2, player.y + event.clientY - height / 2);
  });

  updateUI();
  updateObjective();
  peopleNear();
  requestAnimationFrame(frame);
})();
