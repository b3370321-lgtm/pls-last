let currentLang = 'ko';
let currentRegion = 'hongdae';
let map;
let activeStore = null;
let markersMap = {};
let reviews = {};

const translations = {
    ko: { regions: { hongdae: "홍대 (Hongdae)" }, route: "네이버 지도로 길찾기", days: ["일","월","화","수","목","금","토"], closedDay: "휴무", noCoupons: "사용 가능한 쿠폰이 없습니다", status: { open: "영업중", preparing: "준비중", closed: "영업 종료" } },
    en: { regions: { hongdae: "Hongdae" }, route: "Directions (Naver)", days: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], closedDay: "Closed", noCoupons: "No Coupons", status: { open: "Open", preparing: "Preparing", closed: "Closed" } }
};

const stores = [
    { id: 1, region: 'hongdae', name: { ko: "육몽 홍대본점", en: "Yukmong BBQ" }, category: { ko: "고기", en: "BBQ" }, description: { ko: "360시간 숙성된 고기 전문점", en: "360h aged BBQ house" }, address: "서울 마포구 양화로16길 19", lat: 37.5546, lng: 126.9221, image: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?q=80&w=800", menu: "눈꽃등심, 삼겹살", weeklyHours: ["11:30-23:00","11:30-23:00","11:30-23:00","11:30-23:00","11:30-23:00","11:30-00:00","11:30-00:00"], closedDays: [], status: "open", coupons: [{ ko: "10% 할인", en: "10% Off" }] },
    { id: 2, region: 'hongdae', name: { ko: "스노우번", en: "Snowbun" }, category: { ko: "디저트", en: "Dessert" }, description: { ko: "달콤하고 시원한 디저트", en: "Soft buns and shaved ice" }, address: "서울 마포구 홍익로 10", lat: 37.5555, lng: 126.9230, image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?q=80&w=800", menu: "망고 빙수", weeklyHours: ["12:00-22:00","12:00-22:00","12:00-22:00","12:00-22:00","12:00-22:00","12:00-23:00","12:00-23:00"], closedDays: [1], status: "open", coupons: [{ ko: "무료 토핑", en: "Free Topping" }] },
    { id: 3, region: 'hongdae', name: { ko: "고기꾼 김춘배", en: "Kim Chun-bae" }, category: { ko: "고기", en: "BBQ" }, description: { ko: "아늑한 분위기의 숙성고기", en: "Cozy aged BBQ house" }, address: "서울 마포구 홍익로3길 36", lat: 37.5538, lng: 126.9215, image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800", menu: "오겹살", weeklyHours: ["15:00-01:00","15:00-01:00","15:00-01:00","15:00-01:00","15:00-01:00","15:00-02:00","15:00-02:00"], closedDays: [], status: "open", coupons: [{ ko: "된장찌개 서비스", en: "Free Soup" }] },
    { id: 4, region: 'hongdae', name: { ko: "하와이조개", en: "Hawaii Shell" }, category: { ko: "해산물", en: "Seafood" }, description: { ko: "힙한 분위기의 조개구이", en: "Hip seafood & clams" }, address: "서울 마포구 와우산로21길 19-8", lat: 37.5525, lng: 126.9225, image: "https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?q=80&w=800", menu: "조개구이 세트", weeklyHours: ["16:00-02:00","16:00-02:00","16:00-02:00","16:00-02:00","16:00-02:00","16:00-04:00","16:00-04:00"], closedDays: [], status: "open", coupons: [{ ko: "음료 1캔 무료", en: "Free Soda" }] },
        { id: 5, region: 'hongdae', name: { ko: "홍대부대찌개", en: "hongdae budae jjigae" }, category: { ko: "찌개", en: "JJigae" }, description: { ko: "명실상부1위 찌개", en: "all time best JJigae" }, address: "서울 마포구 홍익로5안길 34 1층", lat: 37.5565, lng: 126.9218, image: "https://ldb-phinf.pstatic.net/20260110_255/1768046260926DckBi_PNG/04B009F8-00AA-498B-9ADC-8EBC18AC3C00.png", menu: "조개구이 세트", weeklyHours: ["16:00-02:00","16:00-02:00","16:00-02:00","16:00-02:00","16:00-02:00","16:00-04:00","16:00-04:00"], closedDays: [], status: "open", coupons: [{ ko: "라면사리 추가1회 무료", en: "Add Free nuddle 1 " }] },

    
];

function createIcon(status, name, count) {
    let cls = status === 'preparing' ? 'marker-preparing' : (status === 'closed' ? 'marker-closed' : 'marker-open');
    return L.divIcon({ className: 'custom-div-icon', html: `<div class="marker-container"><div class="marker-pin ${cls}"><span class="coupon-count">${count}</span></div><div class="marker-label">${name}</div></div>`, iconSize: [100, 60], iconAnchor: [50, 52] });
}

function initApp() {
    if (!map) {
        map = L.map('map', { zoomControl: false }).setView([37.5560, 126.9222], 16);
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png').addTo(map);
    }
    const list = document.getElementById('store-list'); list.innerHTML = '';
    document.getElementById('region-name').innerText = translations[currentLang].regions[currentRegion];
    Object.values(markersMap).forEach(m => map.removeLayer(m)); markersMap = {};

    stores.forEach((s) => {
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = `<img src="${s.image}"><h3>${s.name[currentLang]}</h3><span class="badge">${s.category[currentLang]}</span>`;
        card.onclick = () => { showDetail(s); map.setView([s.lat, s.lng], 17); };
        list.appendChild(card);
        const marker = L.marker([s.lat, s.lng], { icon: createIcon(s.status, s.name[currentLang], (s.coupons || []).length) }).addTo(map);
        marker.on('click', () => showDetail(s)); markersMap[s.id] = marker;
    });
}

function showDetail(s) {
    activeStore = s;
    document.getElementById('detail-name').innerText = s.name[currentLang];
    document.getElementById('detail-image').src = s.image;
    document.getElementById('detail-address').innerText = s.address;
    
    const badge = document.getElementById('detail-status-badge');
    badge.innerText = translations[currentLang].status[s.status];
    badge.className = `status-badge status-${s.status}`;

    // 쿠폰 생성 부분 (class="coupon-item" 추가 완료)
    const cl = document.getElementById('coupon-list');
    cl.innerHTML = s.coupons.length ? '' : `<p style="font-size:12px;color:#999;">${translations[currentLang].noCoupons}</p>`;
    s.coupons.forEach(c => { 
        cl.innerHTML += `<div class="coupon-item">🎫 ${c[currentLang]}</div>`; 
    });

    const hList = document.getElementById('detail-hours'); hList.innerHTML = '';
    s.weeklyHours.forEach((h, i) => {
        const isC = s.closedDays.includes(i);
        hList.innerHTML += `<div style="display:flex;justify-content:space-between;font-size:12px;"><span>${translations[currentLang].days[i]}</span><span style="color:${isC?'red':''}">${isC?translations[currentLang].closedDay:h}</span></div>`;
    });

    renderReviews(s.id);
    document.getElementById('route-btn').innerText = translations[currentLang].route;
    document.getElementById('detail-panel').classList.remove('hidden');
}

function renderReviews(id) {
    const list = document.getElementById('review-list');
    const count = document.getElementById('review-count');
    list.innerHTML = '';
    const items = reviews[id] || [];
    count.innerText = items.length;
    items.forEach(r => {
        const div = document.createElement('div'); div.className = 'review-item';
        div.innerHTML = `<div class="review-top"><span class="review-author">${r.author}</span><span class="review-stars">${'★'.repeat(r.rating)}</span></div><div class="review-text">${r.content}</div>`;
        list.appendChild(div);
    });
}

document.getElementById('review-submit-btn').onclick = () => {
    const a = document.getElementById('review-author'), c = document.getElementById('review-content'), r = document.getElementById('review-rating');
    if (!a.value || !c.value) return;
    if (!reviews[activeStore.id]) reviews[activeStore.id] = [];
    reviews[activeStore.id].push({ author: a.value, content: c.value, rating: parseInt(r.value) });
    a.value = ''; c.value = ''; renderReviews(activeStore.id);
};

document.getElementById('route-btn').onclick = () => {
    if (!activeStore) return;
    const name = encodeURIComponent(activeStore.name[currentLang]);
    location.href = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? `nmap://search?query=${name}&appname=com.connect.project` : `https://map.naver.com/v5/search/${name}`;
};

document.getElementById('reserve-btn').onclick = () => alert("예약 페이지로 이동합니다.");
document.getElementById('buy-btn').onclick = () => alert("구매 페이지로 이동합니다.");
document.getElementById('close-btn').onclick = () => document.getElementById('detail-panel').classList.add('hidden');
window.onload = initApp;