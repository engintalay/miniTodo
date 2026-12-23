# Mini Todo (Masaüstü)

Günlük işleri takip etmek için görsel bir masaüstü yapılacaklar listesi. Electron tabanlıdır; sistem tepsisinde yaşar ve zamanı gelince masaüstü bildirimi (uyarı) gönderir.

## Çalıştırma

```bash
./start.sh          # paketlenmiş sürüm varsa onu, yoksa Electron ile açar
```

Menüye/masaüstüne kısayol eklemek için:

```bash
./install.sh
```

## Özellikler

- İş ekleme, düzenleme (kalem simgesi), silme
- Öncelik: Düşük / Normal / Yüksek (yüksek önce sıralanır)
- Son tarih: gecikenler kırmızı "Gecikti", bugünküler turuncu "Bugün"
- **Hatırlatıcı:** "Hatırlat" kutusunu işaretleyip saat seç; o tarih/saatte masaüstü bildirimi gelir. Bildirime tıklayınca pencere açılır ve ilgili iş vurgulanır.
- **Alt işler:** Her işin altına "Alt iş ekle…" ile alt görev eklenir; alt işler ayrı ayrı tamamlanabilir/silinir.
- **Yorumlar:** Her işin altına yorum eklenir; yorumun tarih-saati otomatik kaydedilir ve yorumun altında gösterilir (silinebilir).
- Filtreler: Tümü, Açık, Bitenler, Bugün
- Üstte açık/biten sayacı ve ilerleme çubuğu
- Sistem tepsisi: uygulama açıkken tepside durur; tepsiden "Pencereyi göster", "Yeni iş ekle…" ve "Çıkış" yapılabilir. Tepsi ipucunda açık/gecikmiş sayısı görünür.
- Pencereyi çarpıdan (X) kapatınca uygulama tamamen kapanır; `./start.sh` terminalde beklemeden çıkar.
- Veriler `~/.config/Mini Todo/todos.json` dosyasında saklanır (sayfa yenilense de kalır)
- Açık/koyu tema otomatik (sistem ayarına göre)
- Alt sağdaki "🔔 Test" butonu bildirimlerin çalıştığını dener

## Geliştirme / paketleme

```bash
npm install
npm start                 # Electron ile geliştirme
npm run dist              # dist/linux-unpacked/mini-todo üretir
```

## Dosyalar

- `main.js` — Electron ana süreç: pencere, tepsi, hatırlatıcı zamanlayıcı, bildirimler
- `preload.js` — güvenli IPC köprüsü (`window.miniTodo`)
- `index.html` — arayüz (HTML + CSS + JS)
- `assets/icon.png` — uygulama/tepsi simgesi
- `start.sh`, `install.sh` — başlatma ve kısayol kurulumu
