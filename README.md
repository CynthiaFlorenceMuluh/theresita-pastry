# Chef T Cakes and Pastry

A mobile-first bakery website for Chef T Cakes and Pastry in Buea, Cameroon. Customers can browse the menu, add pastries to an order, request a custom cake, and send the request to the bakery on WhatsApp or by email. There is no online payment.

## Run locally

```bash
npm install
npm run dev
```

The site uses hash routes such as `/#/menu` and `/#/order`, so it can be published as a static site.

```bash
npm run build
npm run preview
```

## Deploy on Vercel

Vercel can build this site with the Vite preset and no extra config file.

- Framework Preset: Vite
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`

## Where to edit business details

All contact details, hours, social links, currency, and the product list live in [`src/config/bakery.ts`](src/config/bakery.ts).

### Confirmed by the owner

- Site name: Chef T Cakes and Pastry
- Main phone and WhatsApp orders: `+237 653 975 140` (`wa.me/237653975140`)
- Second phone, tap-to-call only: `+237 650 148 156`
- Email: `fontherese6@gmail.com`
- Address: Dirty South, Molyko, Buea, Cameroon
- Google Maps: search for `Dirty South, Molyko, Buea, Cameroon`
- Hours: open 24 hours Monday to Saturday, closed Sunday
- TikTok: [https://www.tiktok.com/@theresitapastries1](https://www.tiktok.com/@theresitapastries1) (`@theresitapastries1`)
- Instagram: [https://www.instagram.com/magartherese](https://www.instagram.com/magartherese) (`@magartherese`)
- Facebook: [https://www.facebook.com/share/1JVxV7Htu2/](https://www.facebook.com/share/1JVxV7Htu2/)

### Still placeholders — replace these

- Every product price is a sample value in `XAF`
- Sample menu names and descriptions should be checked against the real bakery menu

## Ordering

A standard order or custom cake request checks for name, phone, needed-by date, and items. Submitting opens WhatsApp to `+237 653 975 140` with the full message prefilled. Email is offered as an alternative to `fontherese6@gmail.com`. The confirmation page shows the same summary.

## Photos

The logo and the cake, cupcake, loaf cake, and meat pie photos were supplied by the bakery. Doughnuts, cookies, bread, and other items without a bakery photo still use sample images. Some sample photos are from Unsplash and are used under the Unsplash License. The banana bread photo is “Banana bread slices.jpg” by Shisma, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
