// ── 第一部分：创建地图 ──
// 把东京坐标换成成都坐标，缩放级别改成12看全市
const map = L.map('map').setView([30.6598, 104.0633], 12);

L.tileLayer('https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png', {
  attribution: '© Stadia Maps © OpenMapTiles © OpenStreetMap',
  maxZoom: 19
}).addTo(map);


// ── 第二部分：分类定义 ──
const CATEGORIES = {
  sight:   { label: '景点', color: '#4FA8D5' },
  food:    { label: '美食', color: '#E8733A' },
  shop:    { label: '购物', color: '#B46FC4' },
  nature:  { label: '自然', color: '#5BAD6F' },
  culture: { label: '文化', color: '#D4A843' },
};


// ── 第三部分：存储所有标记 ──
const markers = [];


// ── 第四部分：读取 GeoJSON ──
fetch('spots.geojson')
  .then(function(response) {
    return response.json();
  })
  .then(function(data) {
    data.features.forEach(function(feature) {
      const props = feature.properties;
      const coords = feature.geometry.coordinates;
      const cat = CATEGORIES[props.cat];
      const latlng = [coords[1], coords[0]];

      const icon = L.divIcon({
        className: '',
        html: '<div style="'
          + 'width:14px;height:14px;'
          + 'border-radius:50%;'
          + 'background:' + cat.color + ';'
          + 'border:2px solid white;'
          + 'box-shadow:0 2px 6px rgba(0,0,0,0.4)'
          + '"></div>',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
        popupAnchor: [0, -10]
      });

      // 弹窗内容：加上分类颜色标签
      const popupHTML = ''
        + '<b>' + props.name + '</b>'
        + '<span class="popup-tag" style="background:' + cat.color + ';">'
        + cat.label
        + '</span>'
        + '<br><span class="popup-desc">' + props.desc + '</span>';

      const marker = L.marker(latlng, { icon: icon })
        .addTo(map)
        .bindPopup(popupHTML);

      marker._cat = props.cat;
      markers.push(marker);
    });
  });


// ── 第五部分：筛选函数 ──
// 新增：切换按钮高亮
function setFilter(cat) {
  // 更新按钮高亮状态
  const buttons = document.querySelectorAll('#toolbar button');
  buttons.forEach(function(btn) {
    btn.classList.remove('active');
  });

  // 找到被点击的按钮，给它加上 active 样式
  event.target.classList.add('active');

  // 显示或隐藏标记
  markers.forEach(function(marker) {
    if (cat === null || marker._cat === cat) {
      if (!map.hasLayer(marker)) map.addLayer(marker);
    } else {
      if (map.hasLayer(marker)) map.removeLayer(marker);
    }
  });
}