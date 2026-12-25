/* PlanX without internet, and its updates.
 *
 * tool/finish_web.py writes the version and the list of files with their SHA-256 in here. Every version of PlanX is a worker
 * of its own with its own cache, so files of two versions never meet: a new worker downloads its files in the background,
 * checks each one against the list, and waits until boot.js swaps it in. Only then the old cache goes.
 *
 * Kept: PlanX's own files, and the fallback fonts (emoji, Hindi…) from fonts.gstatic.com. Never anything of Supabase. */
'use strict';

const VERSION = '07c098748f36';
/** path → [SHA-256, 1 = only kept once it was used] */
const FILES = {
  "assets/AssetManifest.bin": ["d27a7269588b6bfdda4072283586d2eadd6688fee615038a4a8ce8e9a731cf14"],
  "assets/AssetManifest.bin.json": ["4e5dc6b2fc267f36fd3d6abd7504629b27f4b571c069452ed118349b40892b0e"],
  "assets/AssetManifest.json": ["206f502c4ea6f6ef4cdd034331c4d3bff5dac1787b230bf491eee19e823f2382"],
  "assets/FontManifest.json": ["85b53518ec1987c42cd8cb7b113290f8d041e348c69418c448f9bfa493fe44c8"],
  "assets/NOTICES": ["03ca3a4a4fb1b0c8d0be313a0529a85b3750f13c007f21684af8ad21b8c77642", 1],
  "assets/assets/emoji/a_alien.png": ["7b2318a60f36814c289e92643cbfa8d72caac26d98e955d8cae196d3db9abddf"],
  "assets/assets/emoji/a_bear.png": ["8f108a036c28d25378e3970eea68d00fbf155228b349707f0456e557013a87c9"],
  "assets/assets/emoji/a_cat.png": ["d930f2aee8ae47cb3ca26f2594ddd15df42345d952b5903b776adf4a728860b5"],
  "assets/assets/emoji/a_dog.png": ["7db4c311218a47053e490ec53e7b3995bb83246b0d6992e135868a5220bb32e7"],
  "assets/assets/emoji/a_fox.png": ["1a3bc43212405fb03d8d2bcc709c7f39c99d4a19af06d406cae4724e5fe2b0ad"],
  "assets/assets/emoji/a_frog.png": ["c7926ce26b08536982d021237b10024fd5dd0153fd8bd0334a4eb8e457fb2111"],
  "assets/assets/emoji/a_hamster.png": ["36a63a367b1d4e1bbba74284f5b2c4c741a3ff611bfec764f377ae4da4e2d51c"],
  "assets/assets/emoji/a_koala.png": ["e5ec59d366cffe5e0f7d49144264633c71af2e50961d5cfe011f155a7ddfce1a"],
  "assets/assets/emoji/a_lion.png": ["1f1cf0d0dd94915f3c9f10c3415c5efbd4b8725adfa44a5d564098547076b34b"],
  "assets/assets/emoji/a_monkey.png": ["28457ce308d7563afe96f1e1fc703c7ca760045a56596f89329159c55233e7bd"],
  "assets/assets/emoji/a_octopus.png": ["4dfd49959bc303d641dca3b36c35c3d4d3c4b248c9394aa5879fe2c5edfeb089"],
  "assets/assets/emoji/a_owl.png": ["7dfcdcdebd599787719d98f3057b0822522678e6752369ca3498a780ca7ba443"],
  "assets/assets/emoji/a_panda.png": ["31524ed035f8d769bc7d437268f30a65eb309ea216e84c09823d4f36c2f97070"],
  "assets/assets/emoji/a_penguin.png": ["c513a326631f3758e3ef9729ed2aa3bba46432340657ae63f32fd0332f648341"],
  "assets/assets/emoji/a_rabbit.png": ["49e3894d0e17c2eeea2b81f50d36ff407731d8b1983f3b5d71a7f7304dcbd5b3"],
  "assets/assets/emoji/a_robot.png": ["3f9b5a00b53c8bddda36b6a3f68d00718d9d7d8c04f986a3248e55ae93a7961b"],
  "assets/assets/emoji/a_tiger.png": ["124229ecfb2fa27d6d343aa0827f728ff36c2b7ce6f297f103db76dc847ac3d7"],
  "assets/assets/emoji/a_unicorn.png": ["7d4a8a3e1040e9ba2b5a562413e258ebacc812e5c6d87946b3de53a66d1736b4"],
  "assets/assets/emoji/airplane.png": ["dda8d8e9ccaca71973f4ee75fcab085dcffbb89f3987a9d2cc5401f186268fa1"],
  "assets/assets/emoji/alcohol.png": ["10a5d71fcf8031ffb64e03a5df4f0bf48b97d7ee62cded393f0d2fa9cb736e7a"],
  "assets/assets/emoji/backpack.png": ["f4b1256cc163f2102984a34edffd8b3e7b9d833288e838d6f3423695a61953a6"],
  "assets/assets/emoji/bank.png": ["0f2cede0a2ec7e6c4463341969fba70a46ab4647e1c4c1a8a9f4c7af28130067"],
  "assets/assets/emoji/banknote.png": ["972991729e1ac8acc79b719184f760d41d5decb0f47812b2fab5ff608bebb86e"],
  "assets/assets/emoji/barchart.png": ["0d83833e992b128aa00b85220fc2f777516bbdeb92e9e1e019a7b715ecc6ef97"],
  "assets/assets/emoji/beach.png": ["f1be4e3c04f152edd10eb5d44d850d09b8b3166cc27ca76db1aa19e0106a7cbb"],
  "assets/assets/emoji/bell.png": ["e1c9efed838326cb746462b824456ef382742237017871f4d0fe54c407a9d5bf"],
  "assets/assets/emoji/bills.png": ["3a0d1b4ab48e5f181211f55d954de2e915db0a9749258c75cae8cff92f1983ba"],
  "assets/assets/emoji/briefcase.png": ["b1cee11c4212de4d401109251f79ee875762b88d8b64d89a82847b8ebc0878e0"],
  "assets/assets/emoji/cab.png": ["25f830e2bb1967f9560de8d313f69b5c24acd2ebad13f801a39fac1128266c02"],
  "assets/assets/emoji/cake.png": ["5c5d6961fde0fa82d1aa2242f938ff10b0327e791674c625c912f13ff206933b"],
  "assets/assets/emoji/calendar.png": ["bdb3fc64cb0faa458cc6830407ad2d6a1e875082b3eb262104eb0034f86e2725"],
  "assets/assets/emoji/camping.png": ["c3b9a78c1b6df54884512f64b5b249feda7b071de29160cf4f4e28863cb87e62"],
  "assets/assets/emoji/car.png": ["0fabb870cfe90fb7ba7cebfa689a0e62012ff5658fd6cab05898573d9d268b73"],
  "assets/assets/emoji/card.png": ["8988e8c1f850752f517c28b46f7745c54621c79679cfa1b387e73741d2ba4935"],
  "assets/assets/emoji/chart.png": ["dd5e6b29aa4067c5a4d9e152119497832d70e094b380998e5f5b0c51abbb3a64"],
  "assets/assets/emoji/chat.png": ["b9bdb19ef2e550923bc4f541de049f1633883619564b2aa140a968eaf1d69a0d"],
  "assets/assets/emoji/check.png": ["256e3dd950cf1705ab72511ab242472b4bd7db519aa402a6182c1aaf8c58def9"],
  "assets/assets/emoji/clipboard.png": ["cbe87f41d539362944c6a37aeb67387f118740eb1414377619dd8ed368a069a2"],
  "assets/assets/emoji/cloud.png": ["a4d4629711661a80f6b6b0081c0f84e65352518b2bf23f4c1bec55e297a9fafc"],
  "assets/assets/emoji/coffee.png": ["edeaa3fca5eace5f2546efcd3b3e42ef1fd389a0c51d374dbf7863731db8f314"],
  "assets/assets/emoji/coin.png": ["17e2a0c226342fe2cdd2612c56f5dd188870d1435076f47600313c04876f843b"],
  "assets/assets/emoji/confetti.png": ["92dc91f0566a3e103c71bf8e96ef693aa7509cf810b239203ae2d8b66a11bf0b"],
  "assets/assets/emoji/crystal.png": ["f42c5484bea4f33f7ba8ee2b5c7e2a51d17a9fcec36f2ba92334f62b7f95eb43"],
  "assets/assets/emoji/departure.png": ["07c8cbf1f6463251be3faf64079afb48aeef22224dec5f0b7f484d29f6e2084e"],
  "assets/assets/emoji/drinks.png": ["c974d1e29b90de607ecdafa7200f3f6c53dc554a45c4c79caf1308f800529c6a"],
  "assets/assets/emoji/education.png": ["36f75eaa1e1a849fc950f43962b447c206d96244858468240a6a81beaa97f7be"],
  "assets/assets/emoji/entertainment.png": ["1a6e2d6681865c8834b29576398f82045b170177e4e745d7bce210e80cc98561"],
  "assets/assets/emoji/envelope.png": ["f0d4294e5cba25a026c7a909b11525da473b40b4a9c6f4e416a28f3dcf1f2036"],
  "assets/assets/emoji/flag.png": ["7298ed973fd29a14ca32bf40885c424718e9c5117796b0c25c2fdc8223262e1c"],
  "assets/assets/emoji/food.png": ["5a078744b30da58e854ab7700c501180e0b11337c9d64e33b70585c8b98088a5"],
  "assets/assets/emoji/fuel.png": ["e1932a0772cd613e20ee4761fd9a9d70d670cfb9f321ec2ec4ce85a9eb3ed405"],
  "assets/assets/emoji/gear.png": ["415296d4fadabc2e0f6593143ea632948fef20a1cd73fbbc3dbda571f0421988"],
  "assets/assets/emoji/general.png": ["9c7c74bb551e7f0a3a088791ac715c4ece8c45b2d1910915bc34159f148dee0e"],
  "assets/assets/emoji/ghost.png": ["2a07c00a4af13532717a201e201b7219f02ce91232ea86abd7e74cbf1b5fb42f"],
  "assets/assets/emoji/gifts.png": ["fc9c446401c9fb347f4e9f47e6023247208126047d9ec32059d5e14e127fb562"],
  "assets/assets/emoji/globe.png": ["2425b438be805a2e54bfc1a40f93418c484c6ec392a17090f18ab3fbf62868ac"],
  "assets/assets/emoji/graduation.png": ["af7b4d07c067b9cdb4fa7b717c1c2bcb716a893e6b134c0f33ddeefd86f0be55"],
  "assets/assets/emoji/groceries.png": ["d91cf9705bc1dd6de0bb975d20ca48322082c982f9473cf206cf99675bd416e1"],
  "assets/assets/emoji/handshake.png": ["fd0c3ae54cf208f371636263f4c972b54ac929fef0455b9d15ce72c04fee0f2b"],
  "assets/assets/emoji/health.png": ["39fea3b43ec3fcd7f42cd014f69fb145b2f87540ad823ac99f6c64b3288a76b4"],
  "assets/assets/emoji/heart.png": ["7218cb9f08ed1ef38fcd83fe699a1125d07f50725f4c87a68cb7c9f4efb3c32b"],
  "assets/assets/emoji/hearts.png": ["b882b5354fd3da839dfb0d2dc0481dfbedddd0d4e91eef43a4894580199dbad9"],
  "assets/assets/emoji/home.png": ["57f676a85409d18348c069cebf35b4b4082498b0ddb783c54166eac15d402b81"],
  "assets/assets/emoji/hourglass.png": ["ab4183328a0ec7a0440a6fb48113fdb9145f51235e960c7f17097ebb9f13af97"],
  "assets/assets/emoji/house.png": ["0279b073321551b55c86a10dc2fff5bf66c8dec895672004da43482c5a1de87c"],
  "assets/assets/emoji/inbox.png": ["a2b6a259ec8cc69aba97b26bbe1c82ee6e96f43ecec27811972b0e0a4215d55c"],
  "assets/assets/emoji/key.png": ["ae59ce2b8dcfaa1afcdfe91bde7cc88cf06a8493686a6676706d1c891bb349eb"],
  "assets/assets/emoji/label.png": ["42d25018165b51539a3598fcd48ad8d84731b6642295d88b050531a8d17a5945"],
  "assets/assets/emoji/laptop.png": ["3b8a267f6c3d2721af925782bdbc11c4e1bc9ae806c5c875557b100393665aab"],
  "assets/assets/emoji/link.png": ["5183597c8e1b092dadb3c88607c9b1405c1bea3b82219edc50caa4a8590fd8a8"],
  "assets/assets/emoji/lock.png": ["8c8e9209b8420ac7caf8c94fde6586044d9b91e85728aaaf4b98c2482761ea16"],
  "assets/assets/emoji/memo.png": ["bddf602ea6a0988a77ef51187a3ac8b526791a614a8bb7123705359319a81dcd"],
  "assets/assets/emoji/moneybag.png": ["cec19b9cf0beac5bbd27a07dcbe1e68c54b04112b4641165705ccb920f230292"],
  "assets/assets/emoji/moon.png": ["0a5b5192390983789d430e37582dfda343be19bf8246feda73108484771ba09d"],
  "assets/assets/emoji/motorcycle.png": ["b1d42d17357d5480ad92b92942a550d870601dbdd3cac66a300dbcc582eb0619"],
  "assets/assets/emoji/mountain.png": ["d90e27d3ba0502337756afa1485977da8d5580b60f08c0fa9a1128b60f3f2035"],
  "assets/assets/emoji/page.png": ["f212d11ed09cfef2ca9cfd3b6b35b29ad7a57eb677aa6611fe284763303a1c57"],
  "assets/assets/emoji/party.png": ["70a8e2f9daf1646be9e773751b7f3b6b281a2415cf29c3c3aeebd9c923cdc3e0"],
  "assets/assets/emoji/people.png": ["1169de2f4d600067bc3a135d584cbbfc38ef5212148089dcaff7dedb0dc3d805"],
  "assets/assets/emoji/personalcare.png": ["a065d7c9d54740af0e36614c88f193f82411fcfe595f41076238f89ccd5d1b1c"],
  "assets/assets/emoji/pets.png": ["4332fe23d9d3c6f0c5a91b26bc835b972301d9b50031a7365c176d3c5afbbf51"],
  "assets/assets/emoji/piggy.png": ["8446bb06dc2c1049b28e5413ac6aa3c2cecc18036d1d6f49b135c0ac6c1123fa"],
  "assets/assets/emoji/pizza.png": ["beb2d1ac000003d96711ea8364815641442523285fa59007dd5b589059c74b9a"],
  "assets/assets/emoji/recharge.png": ["c72cf9f888cb74cb8852679184e0dac945ed0340839c98a86c653f51e1e3504d"],
  "assets/assets/emoji/rent.png": ["0279b073321551b55c86a10dc2fff5bf66c8dec895672004da43482c5a1de87c"],
  "assets/assets/emoji/ring.png": ["eebc92da46a996d0ed851c8de8d794e17fdea92f0fd8df22b370dfecd2f9a7ae"],
  "assets/assets/emoji/rocket.png": ["4636925a1dfc76a45dc83c08b983699d39143a0978f794a4e2dfb6cbffdcd7ab"],
  "assets/assets/emoji/scroll.png": ["b977018478e81cfe8f05e46753c8c053f4380e58f0d548c27e212928c84bd27c"],
  "assets/assets/emoji/search.png": ["e8fea91e4652a36486aa9392a67873c987a13389afdae06bbcdae78ab30b4f4f"],
  "assets/assets/emoji/shield.png": ["3c1cc1b14f8dd43e8532f9fb751769cd68382a9f25c012b0549e352a8d953a94"],
  "assets/assets/emoji/ship.png": ["f0a3c51117e08a31d1ba47adb2dce2c6e769a7e9b0e8c23f23986fe31d28db26"],
  "assets/assets/emoji/shopping.png": ["b4c45c21e13eb6f3f2bbfba7a48f57db27a43bf0bb4734fdb7cb0b560f5d51bd"],
  "assets/assets/emoji/sightseeing.png": ["fabe124e007add8f59f1312760b0f634deafe039e81a640f91e9dba3582d7a80"],
  "assets/assets/emoji/sms.png": ["23bb087df4fbea61a1601b43db0258c18a5fc3d12f73095abdfa897b9742b5c5"],
  "assets/assets/emoji/sparkles.png": ["e4490c9ff74a3fd73a8f99c760d65b6ed51b8a3e4ad28da137fec050b77e1058"],
  "assets/assets/emoji/sportsball.png": ["bf8597110e987c13b8a3ac0c317d6903cef29499faa04de695b5fc37dbb5a053"],
  "assets/assets/emoji/stadium.png": ["e8951b5815f54244377e690941865e73197fe428e5b2fcb00479f540234876f2"],
  "assets/assets/emoji/stays.png": ["c96882c404d9ee6240eab2c3ddbf6189fc7c68f53224643a72283ac84015cd20"],
  "assets/assets/emoji/subscription.png": ["a6b7ba810428f99aed9c59b89ce16727ee61d3b61b2434977a0836ef6a7c12f2"],
  "assets/assets/emoji/sun.png": ["f8a161586bf6eb7635845ec8ad7bdf0672fa97947ab4ece4fdfdc1f3f671730a"],
  "assets/assets/emoji/target.png": ["2b2a2d9eec76c5649b8207b050f9135ce666c9d94694e5577aade50c53768437"],
  "assets/assets/emoji/tickets.png": ["e9b2b406070c40ec04f03ef3e5b8f6ce3cdef642e9fe25d4570af3514827f3fa"],
  "assets/assets/emoji/train.png": ["ff71e1b77b516a264a4b49117cb046389aa416534e55855316cc5bf76cae3ba1"],
  "assets/assets/emoji/travel.png": ["4af3bc650c55c2f94a95146a7e92d2c5c969324fb4e19badf977f467a497856b"],
  "assets/assets/emoji/trophy.png": ["7c4a9805f354eb2aec35063a95a4043306efc726324c0d128883f24497857bbc"],
  "assets/assets/emoji/udhaar.png": ["fbc654b97fd38b9599e300bd2ba6c032a744a01ebc16e7f71484d4b89f6041ab"],
  "assets/assets/emoji/utilities.png": ["df7b09aa18301507e6fb8c279df66d9afa465b6fed3e63d2efa84dacebdbbf79"],
  "assets/assets/emoji/warning.png": ["318f534c5d93100443f6e48defc47d76140473d797087af5821587f0feb8003c"],
  "assets/assets/emoji/wave.png": ["fd8d684a2dd4bca71b53eea530ffa226fdd9a17a50b9bebec2788447477f0d39"],
  "assets/assets/emoji/world.png": ["4a9f820aa69194995d91c6a23432814d67ea6740acc9939eadcc8d6ad1b90546"],
  "assets/assets/emoji/worldmap.png": ["f170580a2a2f70662e1de8c76d8263c33202f66f4002e57ad89c997a1b3dc488"],
  "assets/assets/fonts/PlusJakartaSans-400.ttf": ["076831b98043f50f829b6c91db3be4a844641f1c95bccff5c886ed87c661a852"],
  "assets/assets/fonts/PlusJakartaSans-500.ttf": ["b4fc14ec283d54236fd302cdb92546f98ae0ff061ca5ee23453a02bdf4628791"],
  "assets/assets/fonts/PlusJakartaSans-600.ttf": ["50357df108c5d297ec4ece76aeddf49561f3794f67af077cfc2c711b7a75b439"],
  "assets/assets/fonts/PlusJakartaSans-700.ttf": ["32971ad7976930539a11c79ce91ce84092df7f25c5be716b594601842f10a7ae"],
  "assets/assets/fonts/PlusJakartaSans-800.ttf": ["d9e0ddb4a15a0054ad84b4ded3b4b9f354a0b7df426e21a1363d6933728da9d5"],
  "assets/fonts/MaterialIcons-Regular.otf": ["8d604a97d3293f18831d6476bd876b681b8faf7f7c7f6e99b158bbd0acd418b6"],
  "assets/packages/phosphor_flutter/lib/fonts/Phosphor-Bold.ttf": ["e0aafdda2686d53c035b10b7c6ec7182edaa5169ddbc3c0993154379dd2a191b"],
  "assets/packages/phosphor_flutter/lib/fonts/Phosphor-Fill.ttf": ["4002ed6ae66a9153160e97eea17eb9b716efc2ef6bf24ac15bba58be6d0c4209"],
  "assets/packages/phosphor_flutter/lib/fonts/Phosphor.ttf": ["862cd55c806a2915fdd3864b57ea2db86742ef007097269b75c6eff2bdb04071"],
  "assets/shaders/ink_sparkle.frag": ["e01b61b394cf66a641bea87e3b4fe3787d372f636c8bc8a2a67438cdc29da6f6"],
  "boot.js": ["1202c64a8a49501afc3c0863d7e8204d41042d72a8af13c83941e0dc53aa71ba"],
  "canvaskit/canvaskit.js": ["e77cddc61bf65c75dd24d502eaf2f8b300987428b2a348bb33996e0d378673d9"],
  "canvaskit/canvaskit.wasm": ["d2a530cf04824a3f87ea062fae308637fe273ff566e012f7ff68079c3658da41"],
  "canvaskit/chromium/canvaskit.js": ["3fec99215ffea8c0e9ac6110ce627b94ebf7fa3c1e086aa597dcc7e4f613afa7"],
  "canvaskit/chromium/canvaskit.wasm": ["b2dc8cdad4d35fa4f2c3f93d92c36508f760bd5a64e7e3f23dd62fec0fdb9653"],
  "favicon.png": ["045890277c5f7460691b18df858a1ffa48d03c4b62206db7d953931e7df2c3fe"],
  "flutter_bootstrap.js": ["f4f4839bec1b958f94b4ea9732c305be785efdb8bcc5f599270a75904edc178b"],
  "fonts/LICENSE-OFL.txt": ["a00337650af576acfc1a09885e866036f5f04ff749914a3bee558cb3c3ee82fc", 1],
  "fonts/README.txt": ["850f51d18822c6b6b2acda47c313b1076725cece5ade0a60fb6a7f2f27853866", 1],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.0.woff2": ["928e12b560823ba9fe0de01abbdbf35c40fb4c4f27700d4b27b884240df84e1a"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.1.woff2": ["3d6dc79812ee744ecdd79edfec5615e453e6fee42a235cc1694ff029f9fbe2f3"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.10.woff2": ["203659edb0aed836ac36ce7659bc30cd706b4fbc2d73624ceb803bc218ccdd44"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.11.woff2": ["385e562ebc59d03f50366b7ba80fe833bd22ca4e0fa3ccfd6c93f681e20d3477"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.2.woff2": ["c62ab44e5774c86279e001e15df0d4c67cdd518bdc7366dc47f1b59c0f5cf041"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.3.woff2": ["51f31d10bc2be987f091db1d4fd355403b94bd082a0bde87eb7cffcdffdd0865"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.4.woff2": ["23e92d2e456d91ea146de276706d651f2172488df30abe65e5e5cc451023c787"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.5.woff2": ["54c838d33459c44173e7301f6ee1ceb5c5246d059878c3e4d4e45bae09e36b30"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.6.woff2": ["1880e91255718a7d7b4587a5525bc46b2e37b32d788850f09cc1bdf2ffd74851"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.7.woff2": ["ff36706720fd0d853059b1025d7d0928fa71d9eba8fd2a4afe86191fc3657eef"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.8.woff2": ["ee9007c489ff2b25249350c44325bfe91830870d4c89addd8ccf363321064242"],
  "fonts/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFabsE4tq3luCC7p-aXxcn.9.woff2": ["2c6df98bda8729b0df325c2218482d6d4772f44e78694663778e023d4d9acc7a"],
  "fonts/notosans/v37/o-0mIpQlx3QUlC5A4PNB6Ryti20_6n1iPHjcz6L1SoM-jCpoiyD9A99Y41P6zHtY.woff2": ["62a7417925f89dc84917c38d96b7b2e68092106dc3832c7a48129030322e73d8"],
  "fonts/notosanssymbols/v43/rP2up3q65FkAtHfwd-eIS2brbDN6gxP34F9jRRCe4W3gfQ8gb_VFRkzrbQ.woff2": ["08202e258ea583254c036cff46a7077bb5af4f82c41a6c0a6775f6e44d99f1aa"],
  "fonts/notosanssymbols2/v24/I_uyMoGduATTei9eI8daxVHDyfisHr71-gTBWXPM4Q.woff2": ["b0d885dae11e7fb260ce06cb94af4b7c865acbaf692b7f80eb23b0fb3d68153c"],
  "fonts/notosanssymbols2/v24/I_uyMoGduATTei9eI8daxVHDyfisHr71-jrBWXPM4Q.woff2": ["5824d50a6e4eca33bc2aca4fc61ceca9dd518bfe7d4b8c75adad3a8064d0d3a1"],
  "fonts/notosanssymbols2/v24/I_uyMoGduATTei9eI8daxVHDyfisHr71-pTgfA.woff2": ["076185b66a4070d41cc0e52cdad03c00b30084a7438d3e52f2a47cf5e2d1eb01"],
  "fonts/notosanssymbols2/v24/I_uyMoGduATTei9eI8daxVHDyfisHr71-prgfE71.woff2": ["97f469061805041dfda672e164eca7384f01e74ea1362a3aa91cf993be9a1579"],
  "fonts/notosanssymbols2/v24/I_uyMoGduATTei9eI8daxVHDyfisHr71-ujgfE71.woff2": ["2eb49cfc40ca8a57d17e621471a4a2d583f7602676f583459f1dfc733fb94e1d"],
  "fonts/notosanssymbols2/v24/I_uyMoGduATTei9eI8daxVHDyfisHr71-vrgfE71.woff2": ["c90fbe98152bbb119a7e521a048c6aa6fc367879d6e3dae6db5a17582de25ead"],
  "fonts/roboto/v32/KFOmCnqEu92Fr1Me4GZLCzYlKw.woff2": ["35b02ca266b79eb4996590f15817425a1ce9ebf48f84471843233ff614656bf2"],
  "icons/Icon-192.png": ["13cfcece638cd3d2ac599c7ef025849bc99d4f4b3bbc6889d9c90e566b9b8a79"],
  "icons/Icon-512.png": ["23eec7def9ed6907553c759c9c62883b0d765613465380c39e77eaddc7fafde0"],
  "icons/Icon-maskable-192.png": ["2e7d61b0cdf09548479da7b09008fd51c3dc40f073f446f80dee1382a470f38f"],
  "icons/Icon-maskable-512.png": ["38da4a2313c9f10eb85b3a487e80876dfd59d0f3cda8b4a9615a54a418081e78"],
  "icons/apple-touch-icon.png": ["33fc456f93827c67ea93a5db17b4b61da1c90cd45e8ba46e9f1fde4001c8f2ab"],
  "index.html": ["99c893f73fad079b2a5f0ecbe073a30640e8cd7a4d07811c03eb9823bc179a42"],
  "main.dart.js": ["653fb63d7def078627d3d23e92a0b4139d79c1320356c7da52b2c39cc4e039e6"],
  "manifest.json": ["071a80486c56ed86bbb223a148be607b1d682ac3c3a6c1d61f4d6277d57a6e7f"],
  "vendor/tesseract/LICENSE-Apache-2.0.txt": ["b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1", 1],
  "vendor/tesseract/LICENSES-libraries.txt": ["9f3dc354fc1d4c369c4e32c96ef7e86e669275fd29a4582238e5da998d0367a2", 1],
  "vendor/tesseract/README.txt": ["ae13314961416b2ac79aa87793950b2a18fb05d93a520f4318f32d800c443668", 1],
  "vendor/tesseract/eng.traineddata": ["59e8362f8d83592cbebb4cf3dedb17e291af753767527bd32985791650818dbb", 1],
  "vendor/tesseract/tesseract-core-lstm.wasm.js": ["eef5f8b2f8e20e150680b20adaec4a60babafee3adbe8a94583c81fee46e8680", 1],
  "vendor/tesseract/tesseract-core-simd-lstm.wasm.js": ["c58b46a4c796c0b8afccf77591d5b875b6896b45d402bbce8caa6f5362447b38", 1],
  "vendor/tesseract/worker.min.js": ["576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d", 1],
  "vendor/zxing/LICENSE-zxing-cpp.txt": ["cc4d4de0920b0d3912203b5d9aa76728ac4a11087f55da9ea00576db7d1e34e2", 1],
  "vendor/zxing/LICENSE-zxing-wasm.txt": ["fb506e4ade12d7a9efa67c9d76a9a28c8e15d347ca49a69e48e29b40b34ad2ab", 1],
  "vendor/zxing/README.txt": ["7cde67f54ccd7199a5da6179bec933270789f0df2214814e44b637b928cb720c", 1],
  "vendor/zxing/zxing_reader.js": ["98e44c8063b9aa75b31562f6b64b2cead420842ac3e4f57a791c01cd8f450a7a", 1],
  "vendor/zxing/zxing_reader.wasm": ["2ebda08a93eea3efcd8399cda6b276e6a0b1de4fec60b4d8988a047de4c6d1ba", 1],
  "version.json": ["093345ba722779e8c736b2f9b1f3741c552d1aa82976f2755086087b2753bdca"],
};

const CACHE = 'planx-' + VERSION;
const FONTS = 'planx-fonts';
const HOME = 'index.html';
const SCOPE = new URL('./', self.location.href);
const released = !VERSION.startsWith('__');

/** Every browser needs one of the two CanvasKits: the small one relies on Chrome's own text tools (as flutter.js decides). */
const chromium = typeof Intl.v8BreakIterator !== 'undefined' && typeof Intl.Segmenter !== 'undefined';
const wanted = (path) => !FILES[path][1] && (!path.startsWith('canvaskit/') || path.startsWith('canvaskit/chromium/') === chromium);

const ours = (path) => Object.prototype.hasOwnProperty.call(FILES, path);
const url = (path) => new URL(path, SCOPE).href;
/** The address a page asks for (tool/finish_web.py), so that what it has just loaded isn't downloaded a second time. */
const source = (path) => url(path) + (['boot.js', 'flutter_bootstrap.js', 'main.dart.js'].includes(path) ? '?v=' + VERSION : '');
const hex = (buffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');

/** Downloads a file, and only accepts exactly the one that belongs to this version. */
async function download(path) {
  for (const cache of ['default', 'reload']) {
    const answer = await fetch(source(path), { cache });
    if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
    const body = await answer.arrayBuffer();
    if (hex(await crypto.subtle.digest('SHA-256', body)) !== FILES[path][0]) continue; // an older or newer one
    const type = answer.headers.get('content-type') || 'application/octet-stream';
    return new Response(body, { headers: { 'content-type': type, 'content-length': String(body.byteLength), 'x-planx': FILES[path][0] } });
  }
  throw new Error(`${path} is of another version`);
}

/** Fills this version's cache. What is there already stays, so an interrupted download goes on where it stopped. index.html
 * comes last: with it the cache counts as complete. */
async function fill() {
  const cache = await caches.open(CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  const others = [];
  for (const name of await caches.keys()) if (name.startsWith('planx-') && name !== CACHE && name !== FONTS) others.push(await caches.open(name));

  const todo = Object.keys(FILES).filter((path) => path !== HOME && !have.has(url(path)));
  const next = async () => {
    for (let path = todo.shift(); path !== undefined; path = todo.shift()) {
      let file = null;
      for (const old of others) { // most files don't change between two versions
        const same = await old.match(url(path));
        if (same && same.headers.get('x-planx') === FILES[path][0]) file = same;
      }
      for (let tries = 1; !file && wanted(path); tries++) {
        file = await download(path).catch((e) => { if (tries === 4) throw e; });
        if (!file) await new Promise((r) => setTimeout(r, 1000 * tries)); // a weak connection
      }
      if (file) await cache.put(url(path), file);
    }
  };
  await Promise.all([next(), next(), next(), next(), next(), next()]);
  if (!have.has(url(HOME))) await cache.put(url(HOME), await download(HOME));
}

let filling = null;
const fillOnce = () => (filling ??= fill().finally(() => { filling = null; }));

/** The cache can be trusted: all files were in it once. The browser may have thrown it away since. */
async function complete() {
  return !!(await caches.match(url(HOME), { cacheName: CACHE }));
}

async function answer(request, path) {
  try {
    const kept = await caches.match(url(path), { cacheName: CACHE });
    if (kept && (path === HOME || await complete())) return kept;
    // Without a complete cache the page comes from the internet, and then all of it has to.
    if (!(await complete())) return fetch(request);
    const file = await download(path);
    const cache = await caches.open(CACHE);
    await cache.put(url(path), file.clone()).catch(() => {}); // the disk may be full
    return file;
  } catch (e) {
    return path === HOME ? fetch(request) : Response.error();
  }
}

async function font(request) {
  const cache = await caches.open(FONTS).catch(() => null);
  const kept = await cache?.match(request.url);
  if (kept) return kept;
  const file = await fetch(request);
  if (file.ok) await cache?.put(request.url, file.clone()).catch(() => {});
  return file;
}

/** Fonts that a page loaded before this worker was there. They come out of the browser's cache, not from the internet. */
async function keepFonts(urls) {
  const cache = await caches.open(FONTS);
  for (const u of urls) {
    if (new URL(u).hostname !== 'fonts.gstatic.com' || await cache.match(u)) continue;
    const file = await fetch(u, { cache: 'force-cache' }).catch(() => null);
    if (file?.ok) await cache.put(u, file);
  }
}

self.addEventListener('install', (event) => {
  if (released) event.waitUntil(fillOnce());
  else self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('planx-') && name !== FONTS && name !== CACHE) await caches.delete(name);
    // A build without tool/finish_web.py at an address where a finished one was: that one's worker has to go.
    if (!released) await self.registration.unregister();
  })());
});

// Pages of every older version send these two as well, also one that comes back after months: they must stay as they are.
self.addEventListener('message', (event) => {
  const m = event.data || {};
  if (m.planx === 'swap') self.skipWaiting();
  if (m.planx === 'here' && released) {
    event.ports[0]?.postMessage(VERSION);
    event.waitUntil((async () => {
      if (Array.isArray(m.fonts)) await keepFonts(m.fonts).catch(() => {});
      if (m.version !== VERSION) return;
      await fillOnce();
      await self.skipWaiting(); // the page came from the internet and is of this version already
      await self.clients.claim();
    })().catch(() => {}));
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !released) return;
  const to = new URL(request.url);
  if (to.hostname === 'fonts.gstatic.com') return event.respondWith(font(request));
  if (to.origin !== SCOPE.origin || !to.pathname.startsWith(SCOPE.pathname)) return;
  const v = to.searchParams.get('v');
  if (v && v !== VERSION) return;
  const path = decodeURIComponent(to.pathname.slice(SCOPE.pathname.length)) || HOME;
  if (request.mode === 'navigate' ? path === HOME : ours(path)) event.respondWith(answer(request, path));
});
