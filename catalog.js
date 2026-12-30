/* Starting catalog. The Google Sheet takes over once the site is connected.
   This file still decides which photos and stage colour belong to each product ID. */
window.LIONS = {
  settings: {
    SHOP_NAME: "The Lions Premium Scent",
    FACEBOOK_URL: "https://facebook.com/yourpage",
    CONTACT_NUMBER: "0900 000 0000",
    CONTACT_EMAIL: "hello@example.com",
    PAYMENT_TERMS: "FULL",
    DOWN_PAYMENT_TYPE: "PERCENT",
    DOWN_PAYMENT_VALUE: 50,
    COD_NEEDS_DOWN_PAYMENT: "NO",
    BALANCE_NOTE: "The balance is paid when your order is delivered.",
    FREE_SHIPPING_OVER: "",
    TURNSTILE_SITE_KEY: ""
  },
  payments: [
    { id: "GCASH", name: "GCash", note: "Scan with your GCash app", account: "SAMPLE ONLY", number: "0900 000 0000", qr: "img/sample-qr.svg" },
    { id: "BANK", name: "Bank transfer", note: "Scan with your bank app", account: "SAMPLE ONLY", number: "0900 000 0000", qr: "img/sample-qr.svg" },
    { id: "COD", name: "Cash on delivery", note: "Pay when it arrives", account: "", number: "", qr: "" }
  ],
  shipping: [
    { region: "Metro Manila", fee: 50 },
    { region: "Luzon", fee: 100 },
    { region: "Visayas", fee: 150 },
    { region: "Mindanao", fee: 200 }
  ],
  /* Words on the thank you page. Once connected, the "Thank You Page" tab takes over.
     {name} {order} {total} {due} {balance} {shop} fill themselves in. */
  thanks: [
    ["NOTE", "great choice", "Small handwritten line at the top. Blank any Text cell to hide that line"],
    ["GCASH_HEADLINE", "Your order is in, {name}.", "Headline after a buyer sends a payment reference"],
    ["GCASH_MESSAGE", "We have your reference number for {due}. Once we match it with our account, we will email you and start packing.", "Message for GCash buyers"],
    ["GCASH_STEP_1", "We check your payment", "GCash: first step"],
    ["GCASH_STEP_2", "We pack your perfume in its original box", "GCash: second step"],
    ["GCASH_STEP_3", "We email you when it ships", "GCash: third step"],
    ["COD_HEADLINE", "Your order is in, {name}.", "Headline for cash on delivery buyers"],
    ["COD_MESSAGE", "Nothing to pay today. Please prepare {total} in cash for when your perfume arrives.", "Message for cash on delivery buyers"],
    ["COD_STEP_1", "We confirm your order", "COD: first step"],
    ["COD_STEP_2", "We email you when it ships", "COD: second step"],
    ["COD_STEP_3", "You pay {total} at your door", "COD: third step"],
    ["STEPS_TITLE", "What happens next", "Title above the three steps"],
    ["HELP_TEXT", "Need to change something? Message us and mention {order}.", "Small line near the bottom"],
    ["BUTTON_TEXT", "Back to the shop", "Button text"],
    ["BUTTON_LINK", "", "Optional link for the button, like your Facebook page. Blank = back to the shop"]
  ],
  products: [
    { id: "hawas-black", brand: "Rasasi", name: "Hawas Black", label: "For Him", size: "100ml", type: "Eau de Parfum", top: "Citrus, Bergamot, Spice", heart: "Oud, Amber, Woods", base: "Musk, Ambroxan, Resins", description: "Citrus up front, then oud and amber take over. The bottle wears a coiled snake cap over deep smoked glass." },
    { id: "mandarin-sky", brand: "Armaf", name: "Odyssey Mandarin Sky", label: "", size: "", type: "Eau de Parfum", edition: "Vintage Edition", top: "Mandarin, Citrus", heart: "Warm spices, Florals", base: "Amber, Woods", description: "Ripe mandarin over warm spice. Wrapped in an illustrated sleeve with a rope-bound handle." },
    { id: "supremacy-collectors", brand: "Afnan", name: "Supremacy Collector\u2019s Edition", label: "", size: "", type: "", top: "Pineapple, Bergamot, Apple", heart: "Birch, Orange blossom, Amber", base: "Oakmoss, Musk, Ambergris", description: "Bright fruit against birch and oakmoss. A speckled white bottle in a black presentation case." },
    { id: "hawas-ice", brand: "Rasasi", name: "Hawas Ice", label: "For Him", size: "100ml", type: "Eau de Parfum", top: "Apple, Bergamot, Lemon, Star anise", heart: "Plum, Orange blossom, Cardamom", base: "Amber, Musk", description: "Crisp apple and lemon, softened by plum. Midnight-blue glass under a white rope cap." },
    { id: "odyssey-mega", brand: "Armaf", name: "Odyssey Mega", label: "For Him", size: "", type: "Eau de Parfum", edition: "Limited Edition", top: "Lemon, Orange, Bergamot, Mint, Ginger", heart: "Pineapple, Geranium, Juniper, Sage", base: "Tonka bean, Cedar, Vetiver, Musk", description: "Sharp citrus and mint with a clean, woody finish. Dressed in a stitched yellow sleeve." },
    { id: "supremacy-intense", brand: "Afnan", name: "Supremacy Not Only Intense", label: "", size: "", type: "", top: "Blackcurrant, Bergamot, Apple", heart: "Oakmoss, Patchouli, Lavender", base: "Ambergris, Musk, Saffron", description: "Dark fruit over oakmoss and saffron. A mirrored bottle that fades to plum, set in its own case." },
    { id: "shiyaaka-shadow", brand: "Khadlaj", name: "Shiyaaka Shadow", label: "", size: "", type: "", edition: "Special Edition", top: "Grapefruit, Pink pepper, Lavender", heart: "Cashmere wood, Amber, Cedar", base: "Patchouli, Moss, Musk", description: "Peppered grapefruit that settles into cashmere wood. Studded black from cap to base." },
    { id: "hawas-kobra", brand: "Rasasi", name: "Hawas Kobra", label: "For Him", size: "100ml", type: "Eau de Parfum", top: "Bergamot, Mandarin, Ginger", heart: "Green tea, Neroli, Cinnamon", base: "Musk, Ambergris, Woods", description: "Ginger and mandarin with a green tea heart. Gunmetal glass and a snake-coil cap." },
    { id: "shiyaaka-sky", brand: "Khadlaj", name: "Shiyaaka Sky", label: "", size: "", type: "", edition: "Special Edition", top: "Verbena, Bergamot, Mandarin", heart: "Neroli, Orange blossom, Geranium", base: "Vetiver, Sandalwood, Ambroxan, Musk", description: "Verbena and neroli, clean and airy. A studded aqua bottle on a frosted sea-green base." },
    { id: "hayaati", brand: "Lattafa", name: "Hayaati", label: "", size: "", type: "", top: "Apple, Bergamot", heart: "Cinnamon, Woods", base: "Musk, Vanilla", description: "Apple and cinnamon resting on vanilla. Black glass with silver calligraphy." },
    { id: "hawas-ice-freeze", brand: "Rasasi", name: "Hawas Ice Freeze", label: "", size: "100ml", type: "Eau de Parfum", top: "Bergamot, Orange, Mandarin", heart: "Mint, Ginger, Lily of the valley", base: "Ambergris, Sandalwood, Musk", description: "Three kinds of citrus, chilled with mint. Frosted at the base, powder blue at the cap." },
    { id: "club-de-nuit", brand: "Armaf", name: "Club de Nuit Intense Man", label: "For Him", size: "105ml", type: "Eau de Toilette", top: "Lemon, Pineapple, Bergamot, Blackcurrant, Apple", heart: "Birch, Jasmine, Rose", base: "Musk, Ambergris, Patchouli, Vanilla", description: "Pineapple and lemon over smoky birch. Black lacquer, a chain and a single set stone." }
  ],
  photos: {
    "hawas-black": [[930, 892], [678, 986]], "mandarin-sky": [[1067, 821], [654, 829], [1100, 985]],
    "supremacy-collectors": [[1043, 1100], [1100, 1065]], "hawas-ice": [[876, 852], [622, 907]],
    "odyssey-mega": [[1100, 875], [613, 813]], "supremacy-intense": [[1100, 936], [1100, 937]],
    "shiyaaka-shadow": [[1009, 962]], "hawas-kobra": [[1074, 986], [631, 912]], "shiyaaka-sky": [[1100, 994]],
    "hayaati": [[924, 1056], [1100, 1071]], "hawas-ice-freeze": [[874, 884]], "club-de-nuit": [[991, 880]]
  },
  stages: {
    "hawas-black": "#a8744c", "mandarin-sky": "#8f3716", "supremacy-collectors": "#5e151b", "hawas-ice": "#9db4c9",
    "odyssey-mega": "#34302b", "supremacy-intense": "#55303f", "shiyaaka-shadow": "#b4923f", "hawas-kobra": "#a39c9b",
    "shiyaaka-sky": "#0f5c66", "hayaati": "#8d7a6b", "hawas-ice-freeze": "#1d3a60", "club-de-nuit": "#8b94a3"
  },
  occasions: [
    { id: "shiyaaka-sky", title: "The everyday signature", text: "Clean, airy and easy to wear. The one people learn to connect with you." },
    { id: "hawas-black", title: "The night out", text: "Darker, warmer, closer. For dinner, a date, or a room you want to own." },
    { id: "supremacy-collectors", title: "The gift that lands", text: "A presentation case that looks like you planned it for weeks." }
  ],
  featured: ["supremacy-collectors", "mandarin-sky", "hawas-ice-freeze", "shiyaaka-shadow", "shiyaaka-sky"]
};
