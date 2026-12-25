// Lista de canciones de Bikini Horrors, en el mismo orden que el mod original.
// Para activar una canción, pega el enlace del nivel de FunkyMaker en su "url".
// Mientras "url" esté vacío, la canción se muestra como MUY PRONTO.
// Al activar canciones, actualiza también "availableSongs" en songs-count.json.
window.BH_SONGS = {
    v1: [
        {
            id: "guater-game",
            name: "GUATER GAME",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01k6zy7m3cgj5thyahkmnzggzz/releases/01k6zy7m3ewfhf5r1ekas09zbj',
            credits: { music: ["ChezzarCat", "ShashiCandy", "Meiart", "Ug32t", "Alhambrito119"], art: ["ChezzarCat", "Alhambrito119", "Meiart", "Rycecake"], coding: ["ChezzarCat", "Aika"], chart: ["ShashiCandy"] }
        },
        {
            id: "f-is-for-fevil",
            name: "F is for Fevil",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01kcmbcdmpgq4qep76zq5vchtf/releases/01kcmbcdmrb23rt7a7kbjjbqg9',
            credits: { music: ["Meiart"], art: ["Meiart"], coding: ["ChezzarCat", "Meiart", "Aika"], chart: ["Meiart"] }
        },
        {
            id: "infinete",
            name: "Infinete",
            mixes: [
                {
                    id: "infinete",
                    name: "Infinete",
                    url: 'https://funkymaker-app.kingamescreator.com/levels/01kd11bdq3sw64rjrtczg4w9fg/releases/01kd11bdq5z2gkxsft2vyx2tk9',
                    credits: { music: ["ShashiCandy"], art: ["Alhambrito119"], coding: ["Umbra", "ChezzarCat"], chart: ["ShashiCandy"] }
                },
                {
                    id: "infinete-es-mix",
                    name: "Infinete-es-mix",
                    url: '',
                    credits: { music: ["Meiart"], art: ["Alhambrito119", "Meiart"], coding: ["Meiart", "Umbra", "Ug32t"], chart: ["Meiart"] }
                }
            ]
        },
        {
            id: "sunderwater",
            name: "Sunderwater",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01k1e13m0b4xgdwtd9npx49d7p/releases/01k1e13m0fe5nzamnsv4hmvhqt',
            credits: { music: ["ChezzarCat", "Meiart"], art: ["Alhambrito119", "Nef_l3"], coding: ["Ug32t", "ChezzarCat", "Aika"], chart: ["ShashiCandy"] }
        },
        {
            id: "catch-and-fish",
            name: "Catch and Fish",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01k5sbvfdmb9c9hyt2bwg9rr39/releases/01k5sbvfdpc9wqmz7xzmm78jft',
            credits: { music: ["ShashiCandy", "ChezzarCat", "Meiart"], art: ["Meiart", "Umbra"], coding: ["ChezzarCat", "Aika", "Meiart"], chart: ["ShashiCandy"] }
        },
        {
            id: "bubbletwister",
            name: "BubbleTwister",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01k66b6hx6360tzm7bw9n7kq06/releases/01k66b6hx9zbwy8mps2g8z1d8c',
            credits: { music: ["ChezzarCat", "Ug32t"], art: ["ChezzarCat", "Alhambrito119", "JustFloid"], coding: ["ChezzarCat", "Aika", "Ug32t"], chart: ["Meiart"] }
        }
    ],
    v2: [
        {
            id: "i-am-back",
            name: "i-am-back",
            url: '',
            credits: { music: ["ChezzarCat", "MarMar", "Ug32t"], art: ["Meiart", "ChezzarCat", "Alhambrito119", "TennaBob"], coding: ["ChezzarCat", "Ug32t"], chart: ["Meiart", "ShashiCandy"] }
        },
        {
            id: "wordle",
            name: "Wordle",
            url: '',
            credits: { music: ["Meiart"], art: ["Meiart", "Alhambrito119"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "fertility",
            name: "Fertility",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01m6wkcqwxf9e13c6xs35700ef/releases/01m6wkcqx1smgmhbzyayn4afcf',
            credits: { music: ["ChezzarCat"], art: ["Alhambrito119"], coding: ["ChezzarCat"], chart: ["Meiart"] }
        },
        {
            id: "so-retro",
            name: "so-retro",
            url: '',
            card: false,
            credits: { music: ["soRetro"], art: ["soRetro"], coding: ["soRetro"], chart: ["soRetro"] }
        },
        {
            id: "no-phone-zone",
            name: "No Phone Zone",
            url: '',
            credits: { music: ["ShashiCandy", "ChezzarCat", "AaronPKT"], art: ["ChezzarCat"], coding: ["Aika", "ChezzarCat"], chart: ["ShashiCandy"] }
        },
        {
            id: "chromosome",
            name: "chromosome",
            url: '',
            credits: { music: ["Meiart", "ShashiCandy"], art: ["Meiart"], coding: ["Meiart"], chart: ["ShashiCandy"] }
        },
        {
            id: "daddatel",
            name: "Daddatel",
            url: '',
            credits: { music: ["Ug32t", "ChezzarCat"], art: ["Alhambrito119", "Meiart", "Nef_l3"], coding: ["Ug32t", "Umbra"], chart: ["Ug32t"] }
        },
        {
            id: "try-and-trong",
            name: "Try and Trong",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01m14arb036bvw6stmdh8gvw5p/releases/01m14arb05rzeht2dsg34tyacf',
            credits: { music: ["NexusVGM", "ChezzarCat", "Ug32t"], art: ["ChezzarCat", "Alhambrito119", "Meiart"], coding: ["ChezzarCat"], chart: ["ChezzarCat", "Ug32t"] }
        },
        {
            id: "aloha-aloha",
            name: "aloha-aloha",
            url: '',
            credits: { music: ["Meiart", "Ug32t"], art: ["Alhambrito119", "Kaarin_owo"], coding: ["Aika"], chart: ["Meiart"] }
        },
        {
            id: "unheard",
            name: "unheard",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01kz6egf8y43bwk0yapj2h1jrs/releases/01kz6egf92awknjtq920t00gz3',
            credits: { music: ["Meiart"], art: ["Meiart"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "go-to-eat",
            name: "Go to eat",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01kzxtvwsk0g10b0vbd16d1twg/releases/01kzxtvwsp2sxgjh6gt39b5f79',
            credits: { music: ["Umbra", "Coquers"], art: ["Umbra", "Alhambrito119", "TennaBob"], coding: ["Umbra"], chart: ["ShashiCandy"] }
        },
        {
            id: "pneumonoultramicroscopicsilicovolcanoconiosis",
            name: "pneumonoultramicroscopicsilicovolcanoconiosis",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01m3m6gshzabj75b19zd33nd3w/releases/01m3m6gsj29bvy9hdc3n7qx6sz',
            credits: { music: ["Meiart", "Coquers"], art: ["TennaBob", "Nef_l3", "Meiart", "Coquers", "Macarrones05"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "carmaland-retake",
            name: "Carmaland",
            url: '',
            credits: { music: ["ShashiCandy", "Meiart", "Ug32t"], art: ["Alhambrito119", "Kaarin_owo", "Meiart"], coding: ["Umbra", "Ug32t"], chart: ["ShashiCandy"] }
        },
        {
            id: "pop-a-corn",
            name: "pop-a-corn",
            url: '',
            credits: { music: ["ChezzarCat", "Meiart"], art: ["Meiart"], coding: ["ChezzarCat"], chart: ["Meiart"] }
        },
        {
            id: "spotting",
            name: "spotting",
            url: '',
            credits: { music: ["Meiart", "Coquers", "Ug32t", "Umbra", "JaimeMMC"], art: ["Alhambrito119", "Umbra"], coding: ["Umbra"], chart: ["ShashiCandy", "Meiart"] }
        },
        {
            id: "kaka",
            name: "kaka",
            url: '',
            credits: { music: ["Meiart", "Coquers", "Ug32t"], art: ["TennaBob", "Meiart", "Umbra", "Kaarin_owo", "Alhambrito119"], coding: ["Meiart", "Umbra"], chart: ["Meiart"] }
        },
        {
            id: "ayuda-por-favor",
            name: "AYUDA POR FAVOR",
            url: '',
            credits: { music: ["ChezzarCat", "Ug32t", "ShashiCandy", "MarMar"], art: ["ChezzarCat", "JustFloid"], coding: ["Ug32t", "ChezzarCat"], chart: ["ShashiCandy"] }
        },
        {
            id: "la-playa",
            name: "La Playa",
            url: '',
            credits: { music: ["ChezzarCat"], art: ["ChezzarCat", "Aika", "Meiart"], coding: ["Aika", "ChezzarCat"], chart: ["Meiart"] }
        },
        {
            id: "for-you-someday",
            name: "for-you-someday",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01kyagv3wxyrq6x4qz0kt4wbw3/releases/01kyagv3x0a1qd1fyete3505w1',
            credits: { music: ["Meiart", "Ug32t"], art: ["Meiart"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "corre-corre-que-te-pillo",
            name: "Corre corre que te pillo",
            url: '',
            intro: false,
            credits: { music: ["ShashiCandy", "Ug32t", "ChezzarCat", "Coquers"], art: ["Meiart", "Nef_l3", "TennaBob"], coding: ["ChezzarCat", "Ug32t"], chart: ["ShashiCandy", "Meiart"] }
        }
    ],
    v3: [
        {
            id: "vash-a-morir",
            name: "vash-a-morir",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01kyqbczvaj3d6x2ytxgxntyy5/releases/01kyqbczvdcqmw29wdyw5j9xj6',
            credits: { music: ["ChezzarCat"], art: ["Alhambrito119", "Meiart", "ChezzarCat"], coding: ["Aika", "ChezzarCat"], chart: ["ShashiCandy"] }
        },
        {
            id: "paracetamol",
            name: "paracetamol",
            url: '',
            credits: { music: ["ShashiCandy", "ChezzarCat", "Ug32t", "Coquers"], art: ["Alhambrito119", "ChezzarCat", "Nef_l3", "Meiart", "Kaarin_owo", "Aika"], coding: ["Aika", "ChezzarCat"], chart: ["ShashiCandy"] }
        },
        {
            id: "ups-me-caigo",
            name: "ups me caigo",
            url: '',
            credits: { music: ["ShashiCandy", "Amula", "Ug32t"], art: ["Alhambrito119", "Nef_l3", "Netheriiteaxe", "ShashiCandy"], coding: ["Ug32t"], chart: ["Ug32t"] }
        },
        {
            id: "rent-due",
            name: "rent-due",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01kwczv0jwybj5yygae68m8qhf/releases/01kwczv0jyf51e5ahmz8y3mv0y',
            credits: { music: ["Meiart"], art: ["Alhambrito119", "Meiart"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "rumbeling",
            name: "rumbeling",
            url: '',
            credits: { music: ["ShashiCandy", "Coquers", "TennaBob"], art: ["TennaBob", "Alhambrito119", "Ms_Kajin", "Meiart"], coding: ["Meiart"], chart: ["ShashiCandy"] }
        },
        {
            id: "powerscaling",
            name: "Powerscaling",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01m17qkq541vqvas3xq6ep9w2m/releases/01m17qkq56ctyb572h23b1gccx',
            credits: { music: ["Ug32t", "ChezzarCat"], art: ["Alhambrito119", "Nef_l3", "Meiart", "TennaBob"], coding: ["Ug32t", "Meiart", "Aika"], chart: ["Meiart"] }
        },
        {
            id: "barnacles",
            name: "barnacles",
            url: '',
            credits: { music: ["Meiart"], art: ["Alhambrito119", "Meiart", "Nef_l3"], coding: ["ChezzarCat", "Aika", "Meiart"], chart: ["ShashiCandy"] }
        },
        {
            id: "made-in-china",
            name: "made in china",
            url: '',
            credits: { music: ["Coquers", "Meiart"], art: ["Meiart", "Alhambrito119", "Nef_l3"], coding: ["Aika", "Meiart", "ChezzarCat"], chart: ["ShashiCandy", "Meiart"] }
        },
        {
            id: "steamunlocked",
            name: "SteamUnlocked",
            url: '',
            credits: { music: ["ChezzarCat", "Ug32t", "ShashiCandy", "Cencory"], art: ["Peter Morcilla"], coding: ["Ug32t"], chart: ["ShashiCandy", "Ug32t"] }
        },
        {
            id: "flintstone",
            name: "Flintstone",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01m0qv8h427tpgea86dmrtpjqv/releases/01m0qv8h446y7bg4vd8fhkx3ex',
            credits: { music: ["ChezzarCat", "Ug32t"], art: ["ChezzarCat", "Alhambrito119", "Kaarin_owo"], coding: ["Ug32t", "ChezzarCat"], chart: ["ShashiCandy", "Ug32t"] }
        },
        {
            id: "pool-parti",
            name: "POOL PARTI",
            url: '',
            credits: { music: ["ChezzarCat", "Ug32t", "Meiart", "ShashiCandy", "Coquers"], art: ["ChezzarCat", "Alhambrito119", "Meiart", "Nef_l3", "TennaBob", "JustFloid", "Peter Morcilla"], coding: ["Aika", "Meiart", "ChezzarCat"], chart: ["ShashiCandy"] }
        },
        {
            id: "mega-mortal-madness",
            name: "MEGA MORTAL MADNESS",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01kvea0efq36jjqt12w1kng9mk/releases/01kvea0eftr9vg350cpnzf4gy0',
            credits: { music: ["ChezzarCat", "Ug32t", "Coquers"], art: ["ChezzarCat", "JustFloid", "Meiart", "Rycecake"], coding: ["ChezzarCat"], chart: ["ChezzarCat", "Meiart"] }
        }
    ],

    // DLC «Terror y Diversión»: la tienda de Juan José
    dlc: [
        {
            id: "sorry-missclick",
            name: "sorry-missclick",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01mah7hqdnf4a62we908rspnm7/releases/01mah7hqdrrb3xvqkrkbzcyjnx',
            credits: { music: ["ShashiCandy", "Ug32t"], art: ["Super_Cherrygal", "Amula", "Meiart", "Silly_The_Sponge"], coding: ["Ug32t", "Umbra"], chart: ["Ug32t"] }
        },
        {
            id: "miles-de-likes",
            name: "Miles de Likes",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01m71ae7347g2ah2mc1dqqmd5m/releases/01m71ae736sz5jbhn9xr1g9x6t',
            credits: { music: ["Cencory", "MarMar"], art: ["Moon", "JustFloid"], coding: ["ChezzarCat"], chart: ["ChezzarCat"] }
        },
        {
            id: "redkiller",
            name: "redkiller",
            url: '',
            credits: { music: ["Meiart"], art: ["Peter Morcilla", "Volka", "Meiart"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "tu-puta-madre",
            name: "tu-puta-madre",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01majgt6xbggk06v6j9snfrph7/releases/01majgt6xew30ky85jfv572ygc',
            credits: { music: ["Meiart"], art: ["Super_Cherrygal", "Alhambrito119", "Nef_l3", "EllisBros", "Meiart", "Amula"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "finister-finds",
            name: "Finister Finds",
            url: '',
            card: false
        },
        {
            id: "perdizone",
            name: "Perdizone",
            url: '',
            credits: { music: ["NexusVGM", "sssprite", "ChezzarCat"], art: ["ChezzarCat", "Peter Morcilla", "EllisBros", "Postroff"], coding: ["YoSoyAika"], chart: ["YoSoyAika"] }
        },
        {
            id: "online.bob",
            name: "online.bob",
            url: '',
            credits: { music: ["ChezzarCat", "Coquers"], art: ["Alhambrito119", "StrawberryChar", "EllisBros", "Umbra", "Super_Cherrygal", "Amula", "ChezzarCat", "Meiart"], coding: ["Umbra"], chart: ["Meiart"] }
        },
        {
            id: "rempalago",
            name: "rempalago",
            url: '',
            credits: { music: ["Coquers"], art: ["Alhambrito119", "EllisBros", "Meiart", "Cosmix_", "Nebros"], coding: ["Umbra"], chart: ["Meiart"] }
        },
        {
            id: "abuela",
            name: "abuela",
            url: '',
            card: false
        },
        {
            id: "fortnite4",
            name: "Fortnite4",
            url: '',
            credits: { music: ["eden_essence"], art: ["Postroff", "Snootilus", "EllisBros", "Meiart", "ChezzarCat"], coding: ["YoSoyAika"], chart: ["Lemon aid"] }
        },
        {
            id: "who",
            name: "who",
            url: '',
            credits: { music: ["ShashiCandy", "Meiart", "Aaronpkt"], art: ["Postroff", "EllisBros", "Meiart", "Camilo"], coding: ["DuskieWhy"], chart: ["ShashiCandy"] }
        },
        {
            id: "la-odisea-de-cobalea",
            name: "la-odisea-de-cobalea",
            url: 'https://funkymaker-app.kingamescreator.com/levels/01m7wneb56jezzg7gfyw2t2b29/releases/01m7wneb5bjpw67q4f36svemat',
            card: false
        },
        {
            id: "kekkan-draiton",
            name: "Kekkan Draiton",
            url: '',
            credits: { music: ["NexusVGM", "PaigeyPaper", "Ug32t"], art: ["Postroff", "Camilo", "Kaarin_owo", "EllisBros"], coding: ["DuskieWhy"], chart: ["Lemon aid"] }
        },
        {
            id: "trick-or-trouble",
            name: "trick-or-trouble",
            url: '',
            credits: { music: ["Meiart", "ChezzarCat"], art: ["ChezzarCat", "Meiart"], coding: ["Meiart"], chart: ["Meiart"] }
        },
        {
            id: "guater-game-lefa-mix",
            name: "guater-game-lefa-mix",
            url: '',
            credits: { music: ["Amula", "ChezzarCat"], art: ["Meiart"], coding: ["Meiart"], chart: ["Meiart"] }
        }
    ],

    // Canciones que están en los archivos del mod pero no salen en ningún freeplay
    secret: [
        {
            id: "those-two-know",
            name: "Those 2 Know",
            url: '',
            cover: "unknown",
            eye: false,
            card: false
        },
        {
            id: "cucarachabob",
            name: "cucarachabob",
            url: '',
            cover: "unknown",
            eye: false,
            card: false
        },
        {
            id: "realbobb",
            name: "realbobb",
            url: '',
            cover: "unknown",
            eye: false,
            card: false
        },
        {
            id: "spongefunkin",
            name: "spongefunkin",
            url: '',
            cover: "unknown",
            eye: false,
            card: false
        },
        {
            id: "those-who-know",
            name: "THOSE WHO KNOW",
            url: '',
            eye: false,
            card: false
        },
        {
            id: "carmaland",
            name: "CARMALAND",
            url: '',
            card: false
        },
        {
            id: "wordle_lefa",
            name: "Wordle Lefa MIX",
            url: '',
            cover: "unknown",
            card: false
        },
        {
            id: "bibibi-jibabi-ku",
            name: "bibibi jibabi ku",
            url: '',
            cover: "unknown",
            eye: false,
            card: false
        },
        {
            id: "trigal",
            name: "El trigal",
            url: '',
            cover: "unknown",
            eye: false,
            card: false
        }
    ]
};
