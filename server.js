const http = require('http');

const PORT = process.env.PORT || 3000;
const FIREBASE_URL = 'https://tm-net-owner-default-rtdb.firebaseio.com';
const ADMIN_PASS = process.env.ADMIN_PASS || '1234';

const CLIENT_HTML = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>TM PANEL | کیف پول و سرویس‌ها</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<style>
  :root {
    --bg: #070913;
    --card-bg: #11162b;
    --accent: #3b82f6;
    --accent2: #8b5cf6;
    --text: #f8fafc;
    --muted: #94a3b8;
    --border: rgba(255,255,255,0.08);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Tahoma, system-ui, sans-serif; }
  body { background: var(--bg); color: var(--text); padding: 16px; max-width: 480px; margin: 0 auto; padding-bottom: 40px; }
  
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
  .brand { font-size: 18px; font-weight: bold; background: linear-gradient(90deg, #60a5fa, #c084fc); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .live-badge { font-size: 11px; background: rgba(16,185,129,0.15); color: #34d399; padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(16,185,129,0.3); }

  /* Broadcast Banner */
  .notice { display: none; background: linear-gradient(135deg, rgba(59,130,246,0.18), rgba(139,92,246,0.18)); border: 1px solid rgba(96,165,250,0.35); border-radius: 14px; padding: 12px 14px; margin-bottom: 16px; font-size: 13px; line-height: 1.6; }

  /* 3D Flip Credit Card */
  .card-scene { perspective: 1000px; height: 225px; margin-bottom: 22px; cursor: pointer; }
  .card-inner { position: relative; width: 100%; height: 100%; transition: transform 0.65s cubic-bezier(0.4, 0.2, 0.2, 1); transform-style: preserve-3d; }
  .card-scene.flipped .card-inner { transform: rotateY(180deg); }
  .card-face { position: absolute; width: 100%; height: 100%; backface-visibility: hidden; -webkit-backface-visibility: hidden; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 15px 35px rgba(0,0,0,0.45); border: 1px solid rgba(255,255,255,0.15); }
  
  .card-front { background: radial-gradient(circle at top right, #2563eb, #1e1b4b 65%, #0f172a); }
  .card-back { background: linear-gradient(145deg, #131a33, #0b0f21); transform: rotateY(180deg); cursor: default; }

  .card-top { display: flex; justify-content: space-between; align-items: center; }
  .chip { width: 38px; height: 26px; border-radius: 6px; background: linear-gradient(135deg, #fde047, #ca8a04); opacity: 0.9; }
  .flip-hint { font-size: 11px; color: rgba(255,255,255,0.75); background: rgba(255,255,255,0.12); padding: 4px 10px; border-radius: 12px; }
  
  .balance-box { text-align: center; margin: 8px 0; }
  .balance-label { font-size: 12px; color: #cbd5e1; margin-bottom: 4px; }
  .balance-amount { font-size: 26px; font-weight: bold; letter-spacing: 0.5px; }
  .balance-currency { font-size: 13px; color: #93c5fd; margin-right: 4px; }

  .card-bottom { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #cbd5e1; }

  /* Card Back Controls */
  .back-tabs { display: flex; gap: 8px; margin-bottom: 10px; }
  .back-tab { flex: 1; padding: 6px; font-size: 12px; border-radius: 8px; border: 1px solid var(--border); background: rgba(255,255,255,0.05); color: var(--muted); cursor: pointer; text-align: center; }
  .back-tab.active { background: var(--accent); color: #fff; border-color: var(--accent); }
  .back-input { width: 100%; padding: 9px 12px; border-radius: 10px; border: 1px solid var(--border); background: rgba(0,0,0,0.35); color: #fff; font-size: 13px; margin-bottom: 8px; outline: none; }
  .back-actions { display: flex; gap: 8px; }
  .btn-sm { flex: 1; padding: 9px; border-radius: 10px; border: none; font-size: 12px; font-weight: bold; cursor: pointer; }
  .btn-primary { background: linear-gradient(90deg, #3b82f6, #6366f1); color: #fff; }
  .btn-ghost { background: rgba(255,255,255,0.1); color: #e2e8f0; }

  /* Plans Section */
  .section-title { font-size: 15px; font-weight: bold; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; }
  .plans-grid { display: flex; flex-direction: column; gap: 12px; }
  .plan-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 16px; padding: 15px; display: flex; justify-content: space-between; align-items: center; transition: 0.2s; }
  .plan-card:active { transform: scale(0.98); border-color: var(--accent); }
  .plan-info h3 { font-size: 15px; margin-bottom: 5px; }
  .plan-info p { font-size: 12px; color: var(--muted); }
  .plan-price { text-align: left; }
  .price-val { font-size: 15px; font-weight: bold; color: #60a5fa; display: block; margin-bottom: 6px; }
  .buy-btn { background: rgba(59,130,246,0.18); color: #60a5fa; border: 1px solid rgba(59,130,246,0.4); padding: 6px 14px; border-radius: 10px; font-size: 12px; font-weight: bold; cursor: pointer; }
  .toast { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: #1e293b; color: #fff; padding: 10px 18px; border-radius: 12px; font-size: 13px; border: 1px solid rgba(255,255,255,0.15); display: none; z-index: 99; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
</style>
</head>
<body>

<div class="header">
  <div class="brand">TM PANEL</div>
  <div class="live-badge" id="syncStatus">متصل به سرور ابری</div>
</div>

<div class="notice" id="broadcastBox"></div>

<div class="card-scene" id="creditCard" onclick="flipCard(event)">
  <div class="card-inner">
    <!-- Front -->
    <div class="card-face card-front">
      <div class="card-top">
        <div class="chip"></div>
        <div class="flip-hint">برای شارژ و پیگیری لمس کنید ↻</div>
      </div>
      <div class="balance-box">
        <div class="balance-label">موجودی زنده کیف پول</div>
        <div class="balance-amount"><span id="balanceVal">0</span><span class="balance-currency">تومان</span></div>
      </div>
      <div class="card-bottom">
        <span id="userDisplay">کاربر گرامی</span>
        <span>TM NETWORK CARD</span>
      </div>
    </div>

    <!-- Back -->
    <div class="card-face card-back" onclick="event.stopPropagation()">
      <div class="back-tabs">
        <div class="back-tab active" id="tabCharge" onclick="switchTab('charge')">افزایش موجودی</div>
        <div class="back-tab" id="tabTrack" onclick="switchTab('track')">پیگیری پرداخت</div>
      </div>

      <div id="paneCharge">
        <input type="number" id="chargeAmount" class="back-input" placeholder="مبلغ شارژ به تومان (مثلا 100000)">
        <input type="text" id="chargeRef" class="back-input" placeholder="شماره پیگیری / فیش واریز">
        <div class="back-actions">
          <button class="btn-sm btn-primary" onclick="submitPayment()">ثبت و پیگیری شارژ</button>
          <button class="btn-sm btn-ghost" onclick="unflip()">بازگشت ↺</button>
        </div>
      </div>

      <div id="paneTrack" style="display:none;">
        <input type="text" id="trackCode" class="back-input" placeholder="کد پیگیری تراکنش را وارد کنید">
        <div id="trackResult" style="font-size:11px; color:#93c5fd; margin-bottom:8px; min-height:16px;"></div>
        <div class="back-actions">
          <button class="btn-sm btn-primary" onclick="checkTracking()">استعلام وضعیت</button>
          <button class="btn-sm btn-ghost" onclick="unflip()">بازگشت ↺</button>
        </div>
      </div>
    </div>
  </div>
</div>

<div class="section-title">
  <span>سرویس‌ها و پلن‌های فعال</span>
  <span style="font-size:11px; color:var(--muted);" id="planCount">در حال بارگذاری...</span>
</div>
<div class="plans-grid" id="plansList"></div>

<div class="toast" id="toast"></div>

<script>
  const DB = '${FIREBASE_URL}';
  const tg = window.Telegram && window.Telegram.WebApp;
  let userId = 'guest_' + (localStorage.getItem('tm_uid') || Math.floor(100000 + Math.random() * 900000));
  localStorage.setItem('tm_uid', userId.replace('guest_', ''));

  if (tg) {
    tg.ready();
    tg.expand();
    if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
      const u = tg.initDataUnsafe.user;
      userId = 'tg_' + u.id;
      document.getElementById('userDisplay').textContent = u.first_name || 'کاربر تلگرام';
    }
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.style.display = 'block';
    setTimeout(() => t.style.display = 'none', 3000);
  }

  function flipCard(e) {
    document.getElementById('creditCard').classList.add('flipped');
  }
  function unflip() {
    document.getElementById('creditCard').classList.remove('flipped');
  }
  function switchTab(tab) {
    document.getElementById('tabCharge').classList.toggle('active', tab === 'charge');
    document.getElementById('tabTrack').classList.toggle('active', tab === 'track');
    document.getElementById('paneCharge').style.display = tab === 'charge' ? 'block' : 'none';
    document.getElementById('paneTrack').style.display = tab === 'track' ? 'block' : 'none';
  }

  async function loadLiveData() {
    try {
      const [plansRes, noticeRes, balRes] = await Promise.all([
        fetch(DB + '/plans.json'),
        fetch(DB + '/broadcast.json'),
        fetch(DB + '/users/' + userId + '/balance.json')
      ]);

      const plans = await plansRes.json();
      const notice = await noticeRes.json();
      const balance = await balRes.json();

      document.getElementById('balanceVal').textContent = Number(balance || 0).toLocaleString('fa-IR');

      const noticeBox = document.getElementById('broadcastBox');
      if (notice && notice.text && notice.active !== false) {
        noticeBox.style.display = 'block';
        noticeBox.textContent = notice.text;
      } else {
        noticeBox.style.display = 'none';
      }

      const listEl = document.getElementById('plansList');
      listEl.innerHTML = '';
      const arr = plans ? Object.values(plans) : [];
      document.getElementById('planCount').textContent = arr.length + ' پلن موجود';

      if (arr.length === 0) {
        listEl.innerHTML = '<div style="text-align:center;color:var(--muted);padding:24px;font-size:13px;">هنوز پلنی توسط مدیریت ثبت نشده است.</div>';
        return;
      }

      arr.forEach(p => {
        const div = document.createElement('div');
        div.className = 'plan-card';
        div.innerHTML = \`
          <div class="plan-info">
            <h3>\${p.title || 'سرویس ویژه'}</h3>
            <p>\${p.desc || p.botButton || 'تحویل آنی از طریق ربات'}</p>
          </div>
          <div class="plan-price">
            <span class="price-val">\${Number(p.price || 0).toLocaleString('fa-IR')} تومان</span>
            <button class="buy-btn" onclick="selectPlan('\${(p.title||'').replace(/'/g,'')}', \${Number(p.price||0)}, '\${(p.botButton||'').replace(/'/g,'')}')">انتخاب</button>
          </div>
        \`;
        listEl.appendChild(div);
      });
    } catch (err) {
      document.getElementById('syncStatus').textContent = 'خطا در اتصال';
    }
  }

  async function selectPlan(title, price, botButton) {
    if (tg && tg.sendData) {
      try {
        tg.sendData(JSON.stringify({ action: 'buy_plan', title, price, botButton, userId }));
      } catch (e) {}
    }
    showToast('درخواست «' + title + '» ثبت شد. در صورت نیاز موجودی را شارژ کنید.');
  }

  async function submitPayment() {
    const amount = Number(document.getElementById('chargeAmount').value);
    const ref = document.getElementById('chargeRef').value.trim();
    if (!amount || amount < 1000 || !ref) {
      showToast('مبلغ و کد پیگیری را کامل وارد کنید');
      return;
    }
    const payload = {
      userId,
      amount,
      ref,
      status: 'در انتظار تایید مدیریت',
      createdAt: new Date().toLocaleString('fa-IR')
    };
    await fetch(DB + '/payments/' + encodeURIComponent(ref) + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    document.getElementById('chargeAmount').value = '';
    document.getElementById('chargeRef').value = '';
    showToast('فیش با کد ' + ref + ' برای پیگیری ثبت شد');
  }

  async function checkTracking() {
    const code = document.getElementById('trackCode').value.trim();
    const out = document.getElementById('trackResult');
    if (!code) { out.textContent = 'کد را وارد کنید'; return; }
    out.textContent = 'در حال استعلام...';
    const res = await fetch(DB + '/payments/' + encodeURIComponent(code) + '.json');
    const data = await res.json();
    if (!data) {
      out.textContent = 'تراکنشی با این کد یافت نشد.';
    } else {
      out.textContent = 'مبلغ: ' + Number(data.amount).toLocaleString('fa-IR') + ' تومان | وضعیت: ' + data.status;
    }
  }

  loadLiveData();
  setInterval(loadLiveData, 12000);
</script>
</body>
</html>`;

const ADMIN_HTML = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>پنل مدیریت مستقل | TM PANEL</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Tahoma, system-ui, sans-serif; }
  body { background: #06080f; color: #f8fafc; padding: 18px; max-width: 600px; margin: 0 auto; }
  .box { background: #111827; border: 1px solid rgba(255,255,255,0.09); border-radius: 16px; padding: 18px; margin-bottom: 16px; }
  h1 { font-size: 18px; margin-bottom: 12px; color: #60a5fa; }
  h2 { font-size: 15px; margin-bottom: 12px; color: #e2e8f0; }
  input, textarea { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.12); background: #090d16; color: #fff; font-size: 13px; margin-bottom: 10px; outline: none; }
  button { padding: 10px 16px; border-radius: 10px; border: none; font-size: 13px; font-weight: bold; cursor: pointer; background: #2563eb; color: #fff; }
  button.danger { background: #dc2626; padding: 6px 10px; font-size: 11px; }
  button.success { background: #059669; }
  .item { display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #0b101d; border-radius: 10px; margin-bottom: 8px; border: 1px solid rgba(255,255,255,0.05); }
  .muted { color: #94a3b8; font-size: 12px; }
</style>
</head>
<body>

<div id="loginBox" class="box" style="margin-top:40px;">
  <h1>ورود به پنل مدیریت TM PANEL</h1>
  <p class="muted" style="margin-bottom:12px;">این صفحه کاملاً از مینی‌اپ مشتریان جداست.</p>
  <input type="password" id="passInput" placeholder="رمز عبور مدیر (پیش‌فرض: 1234)">
  <button onclick="login()" style="width:100%;">ورود به پنل</button>
</div>

<div id="adminPanel" style="display:none;">
  <div class="box">
    <h1>مدیریت زنده مینی‌اپ و دکمه‌های ربات</h1>
    <p class="muted">تمام تغییرات بلافاصله در Firebase ذخیره و به صفحه مشتریان ارسال می‌شود.</p>
  </div>

  <div class="box">
    <h2>ارسال دستور / پیام فوری به صفحه مشتریان</h2>
    <input type="text" id="noticeText" placeholder="مثلاً: تخفیف ویژه ۲۰٪ برای تمامی پلن‌ها فعال شد">
    <div style="display:flex; gap:8px;">
      <button class="success" onclick="saveNotice(true)">انتشار پیام در مینی‌اپ</button>
      <button class="danger" onclick="saveNotice(false)">حذف پیام</button>
    </div>
  </div>

  <div class="box">
    <h2>افزودن / تنظیم قیمت پلن و دکمه ربات</h2>
    <input type="text" id="pTitle" placeholder="عنوان پلن (مثلاً اشتراک ۱ ماهه نامحدود)">
    <input type="number" id="pPrice" placeholder="قیمت به تومان (مثلاً 150000)">
    <input type="text" id="pBotBtn" placeholder="متن دکمه متناظر در ربات تلگرام">
    <input type="text" id="pDesc" placeholder="توضیح کوتاه زیر پلن">
    <button onclick="addPlan()" style="width:100%;">ذخیره و انتشار در صفحه مشتریان</button>
  </div>

  <div class="box">
    <h2>لیست پلن‌های فعال</h2>
    <div id="plansContainer"></div>
  </div>

  <div class="box">
    <h2>تراکنش‌ها و پیگیری‌های ثبت‌شده مشتریان</h2>
    <div id="paymentsContainer"></div>
  </div>
</div>

<script>
  const DB = '${FIREBASE_URL}';
  const REQUIRED_PASS = '${ADMIN_PASS}';

  function login() {
    if (document.getElementById('passInput').value === REQUIRED_PASS) {
      document.getElementById('loginBox').style.display = 'none';
      document.getElementById('adminPanel').style.display = 'block';
      refreshAll();
    } else {
      alert('رمز عبور اشتباه است');
    }
  }

  async function saveNotice(active) {
    const text = document.getElementById('noticeText').value.trim();
    await fetch(DB + '/broadcast.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, active, updatedAt: Date.now() })
    });
    alert(active ? 'پیام در مینی‌اپ منتشر شد' : 'پیام برداشته شد');
  }

  async function addPlan() {
    const title = document.getElementById('pTitle').value.trim();
    const price = Number(document.getElementById('pPrice').value);
    const botButton = document.getElementById('pBotBtn').value.trim();
    const desc = document.getElementById('pDesc').value.trim();
    if (!title || !price) { alert('عنوان و قیمت الزامی است'); return; }

    const id = 'plan_' + Date.now();
    await fetch(DB + '/plans/' + id + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title, price, botButton, desc })
    });
    document.getElementById('pTitle').value = '';
    document.getElementById('pPrice').value = '';
    document.getElementById('pBotBtn').value = '';
    document.getElementById('pDesc').value = '';
    refreshAll();
  }

  async function deletePlan(id) {
    await fetch(DB + '/plans/' + id + '.json', { method: 'DELETE' });
    refreshAll();
  }

  async function approvePayment(ref, userId, amount) {
    const balRes = await fetch(DB + '/users/' + userId + '/balance.json');
    const curBal = Number(await balRes.json() || 0);
    await fetch(DB + '/users/' + userId + '/balance.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(curBal + Number(amount))
    });
    await fetch(DB + '/payments/' + encodeURIComponent(ref) + '/status.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify('تایید و به کیف پول اضافه شد')
    });
    refreshAll();
  }

  async function refreshAll() {
    const [pRes, payRes] = await Promise.all([
      fetch(DB + '/plans.json'),
      fetch(DB + '/payments.json')
    ]);
    const plans = await pRes.json();
    const payments = await payRes.json();

    const pCont = document.getElementById('plansContainer');
    pCont.innerHTML = '';
    if (plans) {
      Object.values(plans).forEach(p => {
        const div = document.createElement('div');
        div.className = 'item';
        div.innerHTML = \`
          <div>
            <strong>\${p.title}</strong> - <span style="color:#60a5fa;">\${Number(p.price).toLocaleString('fa-IR')} تومان</span>
            <div class="muted">دکمه ربات: \${p.botButton || '-'}</div>
          </div>
          <button class="danger" onclick="deletePlan('\${p.id}')">حذف</button>
        \`;
        pCont.appendChild(div);
      });
    } else {
      pCont.innerHTML = '<div class="muted">پلنی ثبت نشده است.</div>';
    }

    const payCont = document.getElementById('paymentsContainer');
    payCont.innerHTML = '';
    if (payments) {
      Object.values(payments).forEach(pay => {
        const div = document.createElement('div');
        div.className = 'item';
        const isPending = pay.status === 'در انتظار تایید مدیریت';
        div.innerHTML = \`
          <div>
            <strong>کد: \${pay.ref}</strong> (\${Number(pay.amount).toLocaleString('fa-IR')} تومان)
            <div class="muted">کاربر: \${pay.userId} | \${pay.status}</div>
          </div>
          \${isPending ? \`<button class="success" onclick="approvePayment('\${pay.ref}','\${pay.userId}',\${pay.amount})">تایید و شارژ</button>\` : ''}
        \`;
        payCont.appendChild(div);
      });
    } else {
      payCont.innerHTML = '<div class="muted">تراکنشی ثبت نشده است.</div>';
    }
  }
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/' || urlPath === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(CLIENT_HTML);
    return;
  }

  if (urlPath === '/admin' || urlPath === '/admin.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(ADMIN_HTML);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('صفحه پیدا نشد');
});

server.listen(PORT, () => {
  console.log('TM PANEL Server running on port ' + PORT);
});
