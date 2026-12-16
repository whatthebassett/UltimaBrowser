// Emoji and the words they're found by, for picking one by name (tabfolders.js chooseFolderIcon). One per line: the
// emoji, then its name and other words for it. Not every emoji, the ones people tend to want; any other can still be
// typed or pasted as it is.
const EMOJI_NAMES = `
😀 grinning smile happy face
😃 smiley smile happy face
😄 smile happy laugh face
😁 grin beaming smile teeth
😆 laughing laugh happy xd
😅 sweat smile relief nervous
😂 joy laugh tears lol funny
🤣 rofl rolling laughing lol
😊 blush smile happy shy
😇 innocent angel halo
🙂 slight smile
🙃 upside down silly sarcasm
😉 wink
😌 relieved calm
😍 heart eyes love crush
🥰 smiling hearts love adore
😘 kiss blow love
😋 yum delicious tasty tongue
😛 tongue playful
😜 wink tongue crazy
🤪 zany crazy goofy wild
😝 squint tongue
🤑 money mouth rich dollar
🤗 hug hugging
🤭 giggle oops hand over mouth
🤫 shush quiet secret
🤔 thinking think hmm
🤐 zipper mouth secret
🤨 raised eyebrow skeptical
😐 neutral meh
😑 expressionless blank
😶 no mouth silent
😏 smirk
😒 unamused annoyed
🙄 eye roll rolling eyes
😬 grimace awkward
😮‍💨 exhale sigh relief
🤥 lying liar pinocchio
😴 sleeping sleep tired zzz
😪 sleepy tired
🤤 drool drooling
😷 mask sick medical
🤒 thermometer sick ill fever
🤕 bandage hurt injured
🤢 nauseated sick gross
🤮 vomit sick throw up
🤧 sneeze sick cold
🥵 hot heat sweating
🥶 cold freezing ice
😵 dizzy
🤯 mind blown exploding head shocked
🤠 cowboy hat
🥳 party celebrate birthday
😎 cool sunglasses
🤓 nerd geek glasses
🧐 monocle inspect curious
😕 confused
😟 worried
🙁 frown sad
😮 open mouth surprised wow
😯 hushed surprised
😲 astonished shocked
😳 flushed embarrassed
🥺 pleading puppy eyes please
😦 frowning
😧 anguished
😨 fearful scared afraid
😰 anxious sweat worried
😥 sad relieved disappointed
😢 crying cry sad tear
😭 sob crying loudly sad
😱 scream fear shocked horror
😖 confounded
😣 persevere struggle
😞 disappointed sad
😓 downcast sweat
😩 weary tired
😫 tired exhausted
🥱 yawn bored tired
😤 triumph huff steam angry
😡 pout angry mad rage red
😠 angry mad
🤬 cursing swearing angry
😈 devil smiling evil horns
👿 imp devil angry
💀 skull dead death
☠️ skull crossbones poison danger pirate
💩 poop poo
🤡 clown
👹 ogre monster
👺 goblin tengu
👻 ghost boo halloween spooky
👽 alien ufo extraterrestrial
👾 space invader alien game arcade
🤖 robot bot ai
😺 cat smile
😸 cat grin
😹 cat joy tears
😻 cat heart eyes love
😼 cat smirk
😽 cat kiss
🙀 cat weary shocked
😿 cat crying sad
😾 cat pouting angry
🙈 see no evil monkey
🙉 hear no evil monkey
🙊 speak no evil monkey
💋 kiss lips
💌 love letter
💘 heart arrow cupid love
💝 heart ribbon gift love
💖 sparkling heart love
💗 growing heart love
💓 beating heart love
💞 revolving hearts love
💕 two hearts love
💟 heart decoration
❣️ heart exclamation
💔 broken heart sad breakup
❤️ red heart love
🧡 orange heart
💛 yellow heart
💚 green heart
💙 blue heart
💜 purple heart
🤎 brown heart
🖤 black heart
🤍 white heart
💯 hundred 100 perfect score
💢 anger
💥 boom collision explosion
💫 dizzy stars
💦 sweat droplets water splash
💨 dash wind fast
🕳️ hole
💬 speech bubble chat message talk comment
💭 thought bubble thinking
🗨️ speech left chat
🗯️ anger bubble
💤 zzz sleep
👋 wave hello hi bye hand
🤚 raised back hand
✋ raised hand stop high five
🖖 vulcan spock
👌 ok okay perfect hand
🤌 pinched fingers italian
✌️ victory peace hand
🤞 crossed fingers luck hope
🤟 love you hand
🤘 rock horns metal
🤙 call me shaka hang loose
👈 point left
👉 point right
👆 point up
👇 point down
☝️ index up point
👍 thumbs up like yes good approve
👎 thumbs down dislike no bad
✊ fist raised power
👊 punch fist bump
👏 clap applause bravo
🙌 raised hands celebrate hooray praise
👐 open hands
🤲 palms up
🤝 handshake deal agreement partner
🙏 pray please thanks folded hands hope
✍️ writing hand write
💅 nail polish manicure
🤳 selfie
💪 muscle strong flex biceps gym
🦾 mechanical arm prosthetic
🧠 brain smart mind think
🫀 heart organ anatomical
🦷 tooth teeth dentist
🦴 bone
👀 eyes look see watch
👁️ eye
👅 tongue
👄 mouth lips
👶 baby infant child
🧒 child kid
👦 boy
👧 girl
🧑 person adult
👨 man
👩 woman
🧓 older person
👴 old man grandpa
👵 old woman grandma
👮 police officer cop
🕵️ detective spy investigate
💂 guard
👷 construction worker builder
🤴 prince
👸 princess
🧑‍⚕️ health worker doctor nurse
🧑‍🎓 student graduate school
🧑‍🏫 teacher school
🧑‍⚖️ judge law
🧑‍🌾 farmer
🧑‍🍳 cook chef
🧑‍🔧 mechanic
🧑‍🏭 factory worker
🧑‍💼 office worker business
🧑‍🔬 scientist science lab
🧑‍💻 technologist coder developer programmer laptop
🧑‍🎤 singer rock star
🧑‍🎨 artist painter
🧑‍✈️ pilot plane
🧑‍🚀 astronaut space
🧑‍🚒 firefighter
🦸 superhero hero
🦹 supervillain villain
🧙 mage wizard witch magic
🧚 fairy
🧛 vampire dracula
🧜 merperson mermaid
🧝 elf
🧞 genie
🧟 zombie
💆 massage spa
💇 haircut
🚶 walking walk
🏃 running run jog
💃 dancing dance woman
🕺 dancing dance man disco
👯 people bunny ears party
🧘 yoga meditate lotus calm
🛀 bath
🛌 sleeping bed
👥 people group team users friends
👤 person user silhouette profile
👪 family
👨‍👩‍👧 family
👣 footprints
🐵 monkey face
🐒 monkey
🦍 gorilla
🐶 dog puppy pet
🐕 dog
🦮 guide dog
🐩 poodle dog
🐺 wolf
🦊 fox
🦝 raccoon
🐱 cat kitten pet
🐈 cat
🐈‍⬛ black cat
🦁 lion
🐯 tiger
🐅 tiger
🐆 leopard
🐴 horse
🐎 horse racing
🦄 unicorn magic
🦓 zebra
🦌 deer
🐮 cow
🐂 ox
🐷 pig
🐗 boar
🐏 ram sheep
🐑 sheep ewe lamb
🐐 goat
🐪 camel
🦒 giraffe
🐘 elephant
🦏 rhino rhinoceros
🦛 hippo hippopotamus
🐭 mouse
🐹 hamster
🐰 rabbit bunny
🐿️ chipmunk squirrel
🦔 hedgehog
🦇 bat
🐻 bear
🐻‍❄️ polar bear
🐨 koala
🐼 panda
🦥 sloth
🦦 otter
🦨 skunk
🦘 kangaroo
🦡 badger
🐾 paw prints pet
🦃 turkey
🐔 chicken
🐓 rooster
🐣 hatching chick
🐤 baby chick
🐦 bird
🐧 penguin
🕊️ dove peace
🦅 eagle
🦆 duck
🦢 swan
🦉 owl
🦩 flamingo
🦚 peacock
🦜 parrot
🐸 frog
🐊 crocodile alligator
🐢 turtle tortoise slow
🦎 lizard
🐍 snake python
🐲 dragon face
🐉 dragon
🦕 dinosaur sauropod
🦖 t-rex dinosaur
🐳 whale spouting
🐋 whale
🐬 dolphin
🦭 seal
🐟 fish
🐠 tropical fish
🐡 blowfish puffer
🦈 shark
🐙 octopus
🐚 shell
🐌 snail slow
🦋 butterfly
🐛 bug caterpillar
🐜 ant
🐝 bee honeybee
🐞 ladybug ladybird
🦗 cricket
🕷️ spider
🕸️ spider web
🦂 scorpion
🦟 mosquito
🦠 microbe virus germ
💐 bouquet flowers
🌸 cherry blossom flower spring sakura
💮 white flower
🏵️ rosette
🌹 rose flower love
🥀 wilted flower
🌺 hibiscus flower
🌻 sunflower flower
🌼 blossom flower
🌷 tulip flower spring
🌱 seedling plant grow sprout garden
🪴 potted plant houseplant
🌲 evergreen tree pine
🌳 tree deciduous
🌴 palm tree beach tropical
🌵 cactus desert
🌾 rice sheaf grain
🌿 herb leaf
☘️ shamrock clover
🍀 four leaf clover luck lucky
🍁 maple leaf autumn fall canada
🍂 fallen leaf autumn fall
🍃 leaves wind
🍄 mushroom
🌰 chestnut
🍇 grapes fruit
🍈 melon fruit
🍉 watermelon fruit summer
🍊 orange tangerine fruit
🍋 lemon fruit
🍌 banana fruit
🍍 pineapple fruit
🥭 mango fruit
🍎 apple red fruit
🍏 green apple fruit
🍐 pear fruit
🍑 peach fruit
🍒 cherries cherry fruit
🍓 strawberry fruit
🫐 blueberries fruit
🥝 kiwi fruit
🍅 tomato
🫒 olive
🥥 coconut
🥑 avocado
🍆 eggplant aubergine
🥔 potato
🥕 carrot vegetable
🌽 corn maize
🌶️ hot pepper chili spicy
🫑 bell pepper
🥒 cucumber
🥬 leafy greens lettuce salad
🥦 broccoli vegetable
🧄 garlic
🧅 onion
🥜 peanuts nuts
🍞 bread loaf
🥐 croissant
🥖 baguette bread french
🥨 pretzel
🥯 bagel
🥞 pancakes breakfast
🧇 waffle breakfast
🧀 cheese
🍖 meat bone
🍗 poultry leg chicken
🥩 steak meat
🥓 bacon breakfast
🍔 hamburger burger food fast food
🍟 fries french fries chips
🍕 pizza food
🌭 hot dog
🥪 sandwich
🌮 taco mexican
🌯 burrito
🥙 pita kebab falafel
🥚 egg
🍳 cooking fried egg pan breakfast recipe
🥘 shallow pan paella
🍲 pot stew soup
🥣 bowl cereal
🥗 salad green healthy
🍿 popcorn movie cinema
🧈 butter
🧂 salt
🥫 canned food
🍱 bento box lunch
🍘 rice cracker
🍙 rice ball onigiri
🍚 cooked rice
🍛 curry rice
🍜 ramen noodles soup
🍝 spaghetti pasta italian
🍠 sweet potato
🍢 oden
🍣 sushi japanese
🍤 shrimp tempura
🍥 fish cake
🥮 moon cake
🍡 dango
🥟 dumpling
🥠 fortune cookie
🥡 takeout box
🦀 crab
🦞 lobster
🦐 shrimp prawn
🦑 squid
🦪 oyster
🍦 ice cream soft serve
🍧 shaved ice
🍨 ice cream
🍩 doughnut donut
🍪 cookie biscuit
🎂 birthday cake party
🍰 cake shortcake dessert
🧁 cupcake
🥧 pie
🍫 chocolate bar
🍬 candy sweet
🍭 lollipop candy
🍮 custard pudding flan
🍯 honey pot
🍼 baby bottle milk
🥛 milk glass
☕ coffee hot beverage tea cafe
🍵 tea green teacup
🧃 juice box
🥤 cup straw soda drink
🧋 bubble tea boba
🍶 sake
🍺 beer mug drink pub
🍻 beers cheers
🥂 champagne toast celebrate cheers
🍷 wine glass drink
🥃 whisky tumbler
🍸 cocktail martini
🍹 tropical drink cocktail
🍾 champagne bottle celebrate
🧊 ice cube
🥄 spoon
🍴 fork knife cutlery food restaurant
🍽️ plate dinner restaurant
🔪 knife kitchen
🌍 globe earth world europe africa travel
🌎 globe earth world americas
🌏 globe earth world asia australia
🌐 globe meridians internet web
🗺️ world map travel
🧭 compass navigation direction
🏔️ snow mountain
⛰️ mountain hiking
🌋 volcano
🗻 mount fuji mountain japan
🏕️ camping tent outdoors
🏖️ beach umbrella vacation summer holiday
🏜️ desert
🏝️ island desert tropical vacation
🏞️ national park nature
🏟️ stadium sports
🏛️ classical building museum government
🏗️ building construction
🧱 brick wall
🏘️ houses neighborhood
🏚️ derelict house
🏠 house home
🏡 house garden home
🏢 office building work company
🏣 post office
🏥 hospital health medical
🏦 bank money finance
🏨 hotel travel
🏪 convenience store shop
🏫 school education
🏬 department store shopping
🏭 factory industry
🏯 japanese castle
🏰 castle
💒 wedding chapel
🗼 tokyo tower
🗽 statue of liberty new york usa
⛪ church
🕌 mosque
🛕 hindu temple
🕍 synagogue
⛩️ shinto shrine torii
⛲ fountain
⛺ tent camping
🌁 foggy
🌃 night stars city
🏙️ cityscape city skyline
🌄 sunrise mountains
🌅 sunrise sea
🌆 cityscape dusk city sunset
🌇 sunset city
🌉 bridge night
🎠 carousel
🎡 ferris wheel fair
🎢 roller coaster theme park
💈 barber
🎪 circus tent
🚂 locomotive train steam
🚃 railway car train
🚄 high speed train bullet
🚅 bullet train fast
🚆 train
🚇 metro subway underground
🚉 station train
🚊 tram
🚌 bus
🚑 ambulance emergency
🚒 fire engine truck
🚓 police car
🚕 taxi cab
🚗 car automobile drive
🚙 suv car
🚚 delivery truck shipping
🚛 lorry truck
🚜 tractor farm
🏎️ racing car race f1
🏍️ motorcycle motorbike
🛵 scooter moped
🚲 bicycle bike cycling
🛴 kick scooter
🛹 skateboard
⛽ fuel gas station petrol
🚨 siren alert emergency light
🚦 traffic light
🚧 construction work in progress roadwork
⚓ anchor ship sea
⛵ sailboat boat sailing
🚤 speedboat boat
🛳️ cruise ship passenger
⛴️ ferry boat
🚢 ship boat
✈️ airplane plane flight travel trip
🛩️ small airplane
🛫 departure takeoff flight
🛬 arrival landing flight
🪂 parachute
💺 seat
🚁 helicopter
🚀 rocket launch space ship startup fast
🛸 flying saucer ufo
🧳 luggage suitcase travel trip
⌛ hourglass time
⏳ hourglass flowing time waiting
⌚ watch time
⏰ alarm clock time wake
⏱️ stopwatch timer
🕰️ mantelpiece clock
🌑 new moon
🌓 first quarter moon
🌕 full moon
🌙 crescent moon night
🌚 new moon face
🌝 full moon face
🌡️ thermometer temperature weather
☀️ sun sunny weather
⭐ star favorite
🌟 glowing star shine
🌠 shooting star wish
🌌 milky way galaxy space
☁️ cloud weather
⛅ sun behind cloud partly cloudy
⛈️ thunderstorm storm
🌤️ sun small cloud
🌧️ rain cloud weather
🌨️ snow cloud
🌩️ lightning cloud
🌪️ tornado
🌫️ fog
🌬️ wind face
🌀 cyclone hurricane spiral
🌈 rainbow pride
🌂 closed umbrella
☂️ umbrella
☔ umbrella rain
⚡ high voltage lightning electric power energy fast
❄️ snowflake snow winter cold
☃️ snowman winter
⛄ snowman winter
☄️ comet
🔥 fire hot flame lit trending
💧 droplet water drop
🌊 wave ocean sea surf water
🎃 jack o lantern pumpkin halloween
🎄 christmas tree xmas holiday
🎆 fireworks celebrate new year
🎇 sparkler
🧨 firecracker dynamite
✨ sparkles magic new shiny
🎈 balloon party birthday
🎉 party popper celebrate tada congrats
🎊 confetti ball party
🎋 tanabata tree
🎍 pine decoration
🎎 japanese dolls
🎏 carp streamer
🎐 wind chime
🎑 moon viewing
🧧 red envelope
🎀 ribbon bow
🎁 gift present wrapped birthday
🎗️ reminder ribbon
🎟️ admission tickets
🎫 ticket event
🎖️ military medal
🏆 trophy win award champion prize
🏅 sports medal
🥇 first place gold medal winner
🥈 second place silver medal
🥉 third place bronze medal
⚽ soccer football ball sport
⚾ baseball sport
🥎 softball
🏀 basketball sport
🏐 volleyball
🏈 american football sport
🏉 rugby
🎾 tennis sport
🥏 frisbee flying disc
🎳 bowling
🏏 cricket game
🏑 field hockey
🏒 ice hockey
🥍 lacrosse
🏓 ping pong table tennis
🏸 badminton
🥊 boxing glove
🥋 martial arts karate judo
🥅 goal net
⛳ golf flag
⛸️ ice skate
🎣 fishing rod
🤿 diving mask snorkel
🎽 running shirt
🎿 skis skiing
🛷 sled
🥌 curling stone
🎯 direct hit target bullseye goal dart focus
🪀 yo-yo
🪁 kite
🎱 pool 8 ball billiards
🔮 crystal ball fortune magic
🪄 magic wand
🎮 video game controller gaming games play
🕹️ joystick game arcade
🎰 slot machine casino
🎲 die dice game
🧩 puzzle piece jigsaw
🧸 teddy bear toy
♠️ spade cards
♥️ heart suit cards
♦️ diamond suit cards
♣️ club suit cards
♟️ chess pawn
🃏 joker card
🀄 mahjong
🎴 flower playing cards
🎭 performing arts theater drama masks
🖼️ framed picture art painting photo
🎨 palette art paint design creative
🧵 thread sewing
🧶 yarn knitting
👓 glasses eyeglasses
🕶️ sunglasses
🥽 goggles
🥼 lab coat
🦺 safety vest
👔 necktie shirt business
👕 t-shirt shirt clothes
👖 jeans pants
🧣 scarf
🧤 gloves
🧥 coat jacket
🧦 socks
👗 dress
👘 kimono
🥻 sari
🩱 swimsuit
👙 bikini swim
👚 blouse clothes
👛 purse
👜 handbag bag
👝 clutch bag pouch
🛍️ shopping bags shop
🎒 backpack school bag
🩴 flip flop sandal
👞 shoe
👟 sneaker running shoe trainers
🥾 hiking boot
🥿 flat shoe
👠 high heel shoe
👡 sandal
🩰 ballet shoes
👢 boot
👑 crown king queen royal
👒 hat
🎩 top hat
🎓 graduation cap school college university education
🧢 billed cap baseball cap hat
⛑️ rescue helmet
💄 lipstick makeup
💍 ring wedding engagement
💎 gem diamond jewel precious
🔇 muted speaker
🔈 speaker sound
🔊 loud speaker sound volume
📢 loudspeaker announcement
📣 megaphone announce marketing
📯 postal horn
🔔 bell notification
🔕 bell off mute
🎼 musical score
🎵 musical note music song
🎶 musical notes music song
🎙️ studio microphone podcast
🎚️ level slider
🎛️ control knobs
🎤 microphone karaoke sing
🎧 headphones music listen audio
📻 radio
🎷 saxophone jazz
🎸 guitar music rock
🎹 piano keyboard music
🎺 trumpet
🎻 violin
🪕 banjo
🥁 drum
📱 mobile phone smartphone cell
📲 phone arrow call
☎️ telephone phone
📞 telephone receiver call
📟 pager
📠 fax
🔋 battery power
🔌 plug electric
💻 laptop computer work code dev
🖥️ desktop computer monitor
🖨️ printer print
⌨️ keyboard typing
🖱️ computer mouse
💽 minidisc
💾 floppy disk save
💿 cd disc
📀 dvd
🧮 abacus math
🎥 movie camera film video
🎞️ film frames
📽️ projector film
🎬 clapper board movie film cinema video
📺 television tv watch shows
📷 camera photo picture
📸 camera flash photo
📹 video camera
📼 videocassette vhs
🔍 magnifying glass search find
🔎 magnifying glass right search
🕯️ candle
💡 light bulb idea tip
🔦 flashlight torch
🏮 red lantern
📔 notebook decorative
📕 closed book red
📖 open book read reading
📗 green book
📘 blue book
📙 orange book
📚 books library study read learn reading
📓 notebook
📒 ledger
📃 page curl document
📜 scroll document history
📄 page document file
📰 newspaper news
🗞️ rolled newspaper news
📑 bookmark tabs
🔖 bookmark save later read
🏷️ label tag
💰 money bag cash rich finance
🪙 coin
💴 yen banknote money
💵 dollar banknote money cash
💶 euro banknote money
💷 pound banknote money
💸 money wings spend pay
💳 credit card payment pay
🧾 receipt bill
💹 chart yen growth market
✉️ envelope mail email letter
📧 email e-mail mail
📨 incoming envelope mail
📩 envelope arrow mail inbox
📤 outbox tray sent
📥 inbox tray
📦 package box parcel shipping delivery
📫 mailbox
📮 postbox
🗳️ ballot box vote
✏️ pencil write edit draft
✒️ black nib pen
🖋️ fountain pen
🖊️ pen
🖌️ paintbrush paint
🖍️ crayon
📝 memo note write notes todo
💼 briefcase work business job office
📁 file folder
📂 open file folder
🗂️ card index dividers organize
📅 calendar date
📆 tear off calendar schedule
🗒️ spiral notepad notes
🗓️ spiral calendar schedule planner
📇 card index contacts
📈 chart increasing growth up stats stocks trend
📉 chart decreasing down loss
📊 bar chart stats data analytics report
📋 clipboard tasks list
📌 pushpin pin important
📍 round pushpin location place map
📎 paperclip attachment
🖇️ linked paperclips
📏 straight ruler measure
📐 triangular ruler
✂️ scissors cut
🗃️ card file box archive
🗄️ file cabinet archive
🗑️ wastebasket trash bin delete
🔒 locked lock secure private security
🔓 unlocked open
🔏 locked pen
🔐 locked key secure
🔑 key password access
🗝️ old key
🔨 hammer tool build
🪓 axe
⛏️ pick mining
⚒️ hammer pick
🛠️ hammer wrench tools fix build settings
🗡️ dagger
⚔️ crossed swords battle fight
🔫 water pistol
🏹 bow arrow archery
🛡️ shield protect security defense
🔧 wrench tool fix settings
🔩 nut bolt hardware
⚙️ gear settings cog config engineering
🗜️ clamp
⚖️ balance scale law justice legal
🔗 link chain url
⛓️ chains
🧰 toolbox tools
🧲 magnet
🧪 test tube science lab experiment chemistry
🧫 petri dish
🧬 dna genetics biology
🔬 microscope science research
🔭 telescope astronomy space
📡 satellite antenna signal
💉 syringe vaccine injection
🩸 blood
💊 pill medicine drug health
🩹 adhesive bandage
🩺 stethoscope doctor health medical
🚪 door
🛏️ bed sleep
🛋️ couch sofa lamp living room
🪑 chair
🚽 toilet bathroom
🚿 shower
🛁 bathtub bath
🧴 lotion bottle
🧷 safety pin
🧹 broom cleaning sweep
🧺 basket laundry
🧻 toilet paper roll
🧼 soap clean
🧽 sponge clean
🛒 shopping cart shop buy store groceries
🚬 cigarette smoking
⚰️ coffin
🗿 moai statue
🏧 atm cash
🚮 litter bin
🚰 potable water
♿ wheelchair accessibility
🚹 mens room
🚺 womens room
🚻 restroom toilet
⚠️ warning caution alert
🚸 children crossing
⛔ no entry
🚫 prohibited forbidden no
🔞 no one under eighteen adult
☢️ radioactive
☣️ biohazard
⬆️ up arrow
➡️ right arrow
⬇️ down arrow
⬅️ left arrow
↩️ return back arrow
🔄 counterclockwise arrows refresh sync repeat
🔁 repeat loop
🔀 shuffle
🔃 clockwise arrows reload
🔙 back arrow
🔚 end arrow
🔛 on arrow
🔜 soon arrow
🔝 top arrow
🛐 place of worship
⚛️ atom science physics
🕉️ om
✡️ star of david
☸️ wheel of dharma
☯️ yin yang balance
✝️ latin cross
☦️ orthodox cross
☪️ star and crescent
☮️ peace symbol
🕎 menorah
🔯 six pointed star
♈ aries zodiac
♉ taurus zodiac
♊ gemini zodiac
♋ cancer zodiac
♌ leo zodiac
♍ virgo zodiac
♎ libra zodiac
♏ scorpio zodiac
♐ sagittarius zodiac
♑ capricorn zodiac
♒ aquarius zodiac
♓ pisces zodiac
▶️ play button
⏸️ pause button
⏹️ stop button
⏺️ record button
⏭️ next track
⏮️ previous track
⏩ fast forward
⏪ rewind
🔅 dim brightness
🔆 bright brightness
📶 signal bars wifi
📳 vibration mode
📴 phone off
♀️ female sign
♂️ male sign
⚧️ transgender symbol
✖️ multiply times
➕ plus add
➖ minus
➗ divide
♾️ infinity forever
‼️ double exclamation
⁉️ exclamation question
❓ question mark help
❔ white question
❕ white exclamation
❗ exclamation mark important alert
〰️ wavy dash
💱 currency exchange
💲 dollar sign money
⚕️ medical symbol
♻️ recycle recycling green environment
⚜️ fleur de lis
🔱 trident
📛 name badge
🔰 beginner japanese
⭕ hollow circle
✅ check mark button done complete yes
☑️ check box ballot
✔️ check mark tick done
❌ cross mark no wrong cancel delete
❎ cross button
➰ curly loop
➿ double loop
〽️ part alternation
✳️ eight spoked asterisk
✴️ eight pointed star
❇️ sparkle
©️ copyright
®️ registered
™️ trade mark
#️⃣ hash number keycap
*️⃣ asterisk keycap
0️⃣ zero keycap number
1️⃣ one keycap number first
2️⃣ two keycap number second
3️⃣ three keycap number third
4️⃣ four keycap number
5️⃣ five keycap number
6️⃣ six keycap number
7️⃣ seven keycap number
8️⃣ eight keycap number
9️⃣ nine keycap number
🔟 ten keycap number
🔠 uppercase letters abc
🔡 lowercase letters abc
🔢 numbers 1234
🔣 symbols
🔤 latin letters abc
🅰️ a button blood type
🆎 ab button blood type
🅱️ b button blood type
🆑 cl button
🆒 cool button
🆓 free button
ℹ️ information info
🆔 id button identity
Ⓜ️ circled m metro
🆕 new button
🆖 ng button
🅾️ o button
🆗 ok button
🅿️ p button parking
🆘 sos help emergency
🆙 up button
🆚 vs versus
🔴 red circle
🟠 orange circle
🟡 yellow circle
🟢 green circle
🔵 blue circle
🟣 purple circle
🟤 brown circle
⚫ black circle
⚪ white circle
🟥 red square
🟧 orange square
🟨 yellow square
🟩 green square
🟦 blue square
🟪 purple square
🟫 brown square
⬛ black square
⬜ white square
🔶 large orange diamond
🔷 large blue diamond
🔸 small orange diamond
🔹 small blue diamond
🔺 red triangle up
🔻 red triangle down
💠 diamond dot
🔘 radio button
🔳 white square button
🔲 black square button
🏁 chequered flag finish race
🚩 triangular flag red flag
🎌 crossed flags japan
🏴 black flag
🏳️ white flag surrender
🏳️‍🌈 rainbow flag pride lgbt
🏳️‍⚧️ transgender flag
🏴‍☠️ pirate flag
🇺🇸 flag united states usa america
🇬🇧 flag united kingdom uk britain england
🇨🇦 flag canada
🇦🇺 flag australia
🇳🇿 flag new zealand
🇮🇪 flag ireland
🇫🇷 flag france french
🇩🇪 flag germany german
🇮🇹 flag italy italian
🇪🇸 flag spain spanish
🇵🇹 flag portugal
🇳🇱 flag netherlands dutch holland
🇧🇪 flag belgium
🇨🇭 flag switzerland swiss
🇦🇹 flag austria
🇸🇪 flag sweden swedish
🇳🇴 flag norway
🇩🇰 flag denmark
🇫🇮 flag finland
🇵🇱 flag poland
🇺🇦 flag ukraine
🇬🇷 flag greece
🇹🇷 flag turkey
🇪🇺 flag european union eu europe
🇯🇵 flag japan japanese
🇰🇷 flag south korea korean
🇨🇳 flag china chinese
🇹🇼 flag taiwan
🇭🇰 flag hong kong
🇮🇳 flag india indian
🇵🇰 flag pakistan
🇧🇩 flag bangladesh
🇮🇩 flag indonesia
🇵🇭 flag philippines
🇻🇳 flag vietnam
🇹🇭 flag thailand
🇲🇾 flag malaysia
🇸🇬 flag singapore
🇲🇽 flag mexico mexican
🇧🇷 flag brazil
🇦🇷 flag argentina
🇨🇱 flag chile
🇨🇴 flag colombia
🇵🇪 flag peru
🇯🇲 flag jamaica
🇿🇦 flag south africa
🇳🇬 flag nigeria
🇰🇪 flag kenya
🇪🇬 flag egypt
🇲🇦 flag morocco
🇸🇦 flag saudi arabia
🇦🇪 flag united arab emirates uae
🇮🇱 flag israel
🇵🇸 flag palestine
🇮🇷 flag iran
🇷🇺 flag russia
`.trim().split('\n').map((line) => {
  const [emoji, ...words] = line.trim().split(/\s+/);
  return { emoji, words };
});

// what a common word means first (otherwise "fire" finds the fire engine before the fire)
const EMOJI_FIRST = {
  heart: '❤️', love: '❤️', fire: '🔥', game: '🎮', games: '🎮', gaming: '🎮', work: '💼', plane: '✈️', travel: '✈️', music: '🎵',
  cat: '🐱', dog: '🐶', bird: '🐦', fish: '🐟', bear: '🐻', star: '⭐', book: '📚', books: '📚', study: '📚', learn: '📚',
  money: '💰', finance: '💰', home: '🏠', house: '🏠', school: '🏫', food: '🍔', sun: '☀️', moon: '🌙', tree: '🌳', flower: '🌸',
  car: '🚗', phone: '📱', computer: '💻', code: '💻', mail: '✉️', email: '📧', chat: '💬', news: '📰', video: '🎬', movie: '🎬',
  photo: '📷', art: '🎨', shop: '🛒', shopping: '🛍️', sport: '⚽', sports: '⚽', health: '🩺', science: '🧪', idea: '💡',
  tools: '🛠️', settings: '⚙️', lock: '🔒', party: '🎉', coffee: '☕', water: '💧', earth: '🌍', world: '🌍', space: '🚀',
  cloud: '☁️', eye: '👁️', face: '😀', smile: '🙂', happy: '😊', sad: '😢', laugh: '😂', check: '✅', done: '✅', warning: '⚠️',
  pin: '📌', folder: '📁', file: '📄', calendar: '📅', chart: '📊', data: '📊', team: '👥', people: '👥', person: '👤',
};

// The emoji whose words fit `query` best (every word of it starting one of theirs), best first.
function searchEmoji(query, limit = 44) {
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  // the first pick of the word typed, or of the common words it starts (from three letters: "hea" is heart first)
  const q = terms.join(' ');
  const firsts = [...new Set(EMOJI_FIRST[q] ? [EMOJI_FIRST[q]] : q.length >= 3 ? Object.keys(EMOJI_FIRST).filter((k) => k.startsWith(q)).map((k) => EMOJI_FIRST[k]) : [])];
  const found = firsts.map((emoji, i) => ({ emoji, score: Infinity, i: i - firsts.length }));
  for (const [i, e] of EMOJI_NAMES.entries()) {
    let score = 0;
    for (const term of terms) {
      const at = e.words.findIndex((w) => w.startsWith(term));
      if (at < 0) { score = -1; break; }
      // a whole word beats the start of one, and its name (the first words) beats its other words
      score += (e.words[at] === term ? 3 : 1) + (at === 0 ? 2 : at === 1 ? 1 : 0);
    }
    if (score > 0 && !firsts.includes(e.emoji)) found.push({ emoji: e.emoji, score, i });
  }
  return found.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, limit).map((f) => f.emoji);
}
