# ruff: noqa: E501
"""Fixed demo data used by seed.py. Hand-written people first, then pools for generated ones."""

# fmt: off

CITIES = {
    # Germany
    "Munich": (48.137, 11.575), "Berlin": (52.520, 13.405), "Hamburg": (53.551, 9.993),
    "Cologne": (50.938, 6.960), "Frankfurt": (50.110, 8.682), "Stuttgart": (48.776, 9.183),
    # Kenya, cities and rural villages
    "Nairobi": (-1.286, 36.817), "Kiambu": (-1.171, 36.835), "Thika": (-1.033, 37.069),
    "Mombasa": (-4.043, 39.668), "Kisumu": (-0.091, 34.768), "Nakuru": (-0.303, 36.080),
    "Othaya": (-0.547, 36.943), "Nyeri": (-0.420, 36.947), "Siaya": (0.061, 34.288),
    "Kilifi": (-3.630, 39.849), "Machakos": (-1.517, 37.263), "Kitui": (-1.367, 38.011),
    "Kakamega": (0.282, 34.752), "Bungoma": (0.564, 34.561),
}

GERMANY = {"Munich", "Berlin", "Hamburg", "Cologne", "Frankfurt", "Stuttgart"}

# name, organisation, country, visit radius km, cities they cover
COORDINATORS = [
    ("Wanjiru Kamau", "Nairobi Elder Care Network", "Kenya", 30,
     ["Nairobi", "Kiambu", "Thika", "Nakuru", "Othaya", "Nyeri", "Machakos", "Kitui"]),
    ("Petra Huber", "Seniorenheim Sonnenhof Muenchen", "Germany", 15, ["Munich", "Stuttgart"]),
    ("Jonas Becker", "Nachbarschaftshilfe Berlin", "Germany", 20, ["Berlin"]),
    ("Fatuma Ali", "Mombasa Wazee Support", "Kenya", 25, ["Mombasa", "Kilifi"]),
    ("Daniel Ouma", "Kisumu Lakeside Elders", "Kenya", 30, ["Kisumu", "Siaya", "Kakamega", "Bungoma"]),
    ("Birgit Schulz", "Pflegeheim Elbblick Hamburg", "Germany", 15, ["Hamburg"]),
    ("Sabine Koch", "Seniorenzentrum Haus am Main", "Germany", 15, ["Frankfurt"]),
    ("Thomas Wagner", "Rheinblick Pflegeheim Koeln", "Germany", 15, ["Cologne"]),
]

SPONSORS = [
    ("IMC", 60000, None),
    ("Christmas Together Campaign", 3000, "Christmas"),
    ("Mombasa Coast Education Trust", 4000, "Mombasa"),
    ("Munich Community Foundation", 3000, "Munich"),
]

# name, description, icon, price, stock, sponsor id, region (ids 1 to 5 stay IMC for the demo)
REWARDS = [
    ("Mobile data bundle", "10 GB of mobile data", "data", 30, 500, 1, "Any"),
    ("School supplies", "Books, pens and a backpack", "supplies", 50, 300, 1, "Any"),
    ("Online course fees", "Fees for one online course of your choice", "course", 120, 100, 1, "Any"),
    ("Tablet", "A 10-inch tablet for school and video calls", "tablet", 300, 40, 1, "Any"),
    ("Laptop", "A refurbished laptop for studying", "laptop", 700, 10, 1, "Any"),
    ("Language course voucher", "A German or English course at a Munich adult education centre", "course", 150, 40, 4, "Germany"),
    ("Christmas book bundle", "Three books of your choice for the holidays", "supplies", 60, 100, 2, "Any"),
    ("Exam prep bundle", "KCSE revision books and a scientific calculator", "supplies", 80, 80, 3, "Kenya"),
    ("Study data pack", "20 GB of data for online classes", "data", 50, 200, 3, "Kenya"),
]
REWARD_WEIGHTS = [35, 28, 14, 17, 6, 12, 14, 14, 30]


def s(day, start, end):
    return {"day": day, "start": start, "end": end}


# first_name, age, city, languages, interests, needs, preferred slots (local time)
SENIORS = [
    ("Grace", 79, "Kiambu", ["Swahili", "Kikuyu"], ["football", "radio dramas", "gardening"], ["poor_eyesight"], [s("thu", "14:00", "17:00")]),
    ("Herbert", 84, "Munich", ["German"], ["chess", "history", "football"], ["wheelchair"], [s("tue", "15:00", "17:00"), s("thu", "10:00", "12:00")]),
    ("Jena", 78, "Berlin", ["German", "English"], ["crime novels", "radio plays", "gardening"], [], [s("fri", "18:00", "22:00"), s("sat", "18:00", "22:00")]),
    ("Achieng", 82, "Kisumu", ["Luo", "Swahili", "English"], ["church music", "fishing", "storytelling"], ["hearing_loss"], [s("mon", "10:00", "13:00")]),
    ("Fatma", 76, "Berlin", ["Turkish", "German"], ["cooking", "family", "gardening"], [], [s("mon", "16:00", "19:00")]),
    ("Otieno", 88, "Nairobi", ["Swahili", "Luo"], ["politics", "news", "draughts"], ["hearing_loss"], [s("thu", "16:00", "19:00")]),
    ("Ingrid", 81, "Munich", ["German", "English"], ["knitting", "classical music", "travel"], ["hearing_loss"], [s("wed", "15:00", "18:00")]),
    ("Youssef", 78, "Berlin", ["Arabic", "German"], ["poetry", "tea", "football"], [], [s("tue", "18:00", "21:00")]),
    ("Wanjiku", 85, "Thika", ["Kikuyu", "Swahili"], ["farming", "church choir", "grandchildren"], ["poor_eyesight"], [s("tue", "14:00", "17:00")]),
    ("Helga", 90, "Munich", ["German"], ["baking", "gardening", "crossword puzzles"], ["dementia"], [s("mon", "09:00", "12:00")]),
    ("Baraka", 77, "Mombasa", ["Swahili", "English"], ["fishing", "football", "music"], [], [s("sat", "09:00", "13:00")]),
    ("Olga", 83, "Berlin", ["Russian", "German"], ["ballet", "chess", "cooking"], [], [s("tue", "16:00", "19:00")]),
    ("Mehmet", 80, "Munich", ["Turkish", "German"], ["football", "backgammon", "music"], ["wheelchair"], [s("thu", "13:00", "17:00")]),
    ("Zawadi", 75, "Mombasa", ["Swahili"], ["cooking", "radio", "church"], ["poor_eyesight"], [s("tue", "09:00", "12:00")]),
    ("Gertrud", 87, "Munich", ["German"], ["opera", "cats", "gardening"], ["hearing_loss", "wheelchair"], [s("sat", "10:00", "13:00")]),
    ("Kamau", 81, "Nakuru", ["Kikuyu", "Swahili", "English"], ["farming", "history", "football"], [], [s("wed", "16:00", "19:00")]),
    ("Amina", 79, "Mombasa", ["Swahili", "Arabic"], ["cooking", "poetry", "sewing"], [], [s("mon", "15:00", "18:00")]),
    ("Klaus", 86, "Berlin", ["German", "English"], ["trains", "history", "jazz"], ["dementia"], [s("sat", "10:00", "16:00")]),
    ("Leyla", 74, "Berlin", ["Arabic", "German", "English"], ["cooking", "films", "family"], [], [s("sun", "12:00", "17:00")]),
    ("Njeri", 80, "Nairobi", ["Kikuyu", "Swahili", "English"], ["knitting", "church choir", "gardening"], ["hearing_loss"], [s("wed", "14:00", "17:00")]),
    ("Hans", 89, "Munich", ["German"], ["football", "card games", "mountains"], ["poor_eyesight"], [s("sun", "10:00", "13:00")]),
]

# name, age, city, languages, interests, free slots (local time), verified, skills
VOLUNTEERS = [
    ("Amani", 20, "Munich", ["Swahili", "English", "German"], ["football", "music", "cooking"], [s("thu", "13:00", "18:00")], False, []),
    ("Lukas", 22, "Munich", ["German", "English"], ["chess", "history", "hiking"], [s("tue", "14:00", "18:00"), s("sat", "10:00", "14:00")], True, ["mobility_assistance"]),
    ("Brian", 23, "Nairobi", ["Swahili", "English"], ["football", "video games", "music"], [s("sat", "09:00", "13:00"), s("sun", "14:00", "18:00")], True, []),
    ("Aylin", 21, "Berlin", ["Turkish", "German", "English"], ["cooking", "films", "dancing"], [s("mon", "16:00", "20:00"), s("wed", "16:00", "20:00")], True, []),
    ("Faith", 19, "Nairobi", ["Swahili", "Kikuyu", "English"], ["church choir", "fashion", "reading"], [s("thu", "09:00", "12:00"), s("fri", "14:00", "18:00")], False, []),
    ("Omar", 24, "Berlin", ["Arabic", "German", "English"], ["poetry", "football", "coding"], [s("tue", "18:00", "21:00"), s("thu", "18:00", "21:00")], True, []),
    ("Sophie", 20, "Munich", ["German", "English", "French"], ["classical music", "knitting", "travel"], [s("wed", "15:00", "18:00"), s("sat", "14:00", "17:00")], True, ["hearing_loss_support"]),
    ("Kevin", 21, "Kisumu", ["Luo", "Swahili", "English"], ["fishing", "music", "storytelling"], [s("mon", "10:00", "13:00"), s("wed", "10:00", "13:00")], False, []),
    ("Mercy", 22, "Thika", ["Kikuyu", "Swahili", "English"], ["farming", "church choir", "cooking"], [s("tue", "14:00", "17:00"), s("sat", "10:00", "13:00")], True, ["low_vision_support"]),
    ("Jonas", 25, "Munich", ["German"], ["baking", "gardening", "puzzles"], [s("mon", "09:00", "12:00"), s("fri", "09:00", "12:00")], True, ["dementia_experience"]),
    ("Hassan", 20, "Mombasa", ["Swahili", "Arabic", "English"], ["fishing", "football", "poetry"], [s("fri", "15:00", "19:00"), s("sun", "10:00", "14:00")], False, []),
    ("Elif", 23, "Munich", ["Turkish", "German"], ["backgammon", "music", "football"], [s("wed", "17:00", "20:00"), s("thu", "13:00", "17:00")], True, ["mobility_assistance"]),
    ("Daniel", 19, "Nakuru", ["Kikuyu", "Swahili", "English"], ["history", "farming", "debate"], [s("thu", "15:00", "18:00")], False, []),
    ("Anna", 22, "Berlin", ["German", "English", "Russian"], ["ballet", "chess", "literature"], [s("tue", "16:00", "19:00"), s("thu", "16:00", "19:00")], True, []),
    ("Wambui", 24, "Nairobi", ["Kikuyu", "Swahili", "English"], ["knitting", "gardening", "church choir"], [s("mon", "14:00", "17:00"), s("wed", "14:00", "17:00")], True, ["hearing_loss_support"]),
    ("Felix", 21, "Hamburg", ["German", "English"], ["trains", "jazz", "history"], [s("sat", "10:00", "16:00")], False, []),
    ("Nadia", 20, "Berlin", ["Arabic", "German", "English"], ["cooking", "films", "fashion"], [s("sun", "12:00", "17:00")], True, []),
    ("Peter", 23, "Mombasa", ["Swahili", "English"], ["cooking", "radio", "music"], [s("tue", "09:00", "12:00"), s("sat", "14:00", "17:00")], True, ["low_vision_support"]),
    ("Mia", 19, "Munich", ["German", "English"], ["cats", "opera", "gardening"], [s("mon", "15:00", "18:00"), s("thu", "09:00", "12:00")], False, []),
    ("Joseph", 22, "Nairobi", ["Swahili", "English"], ["news", "politics", "draughts"], [s("thu", "16:00", "19:00"), s("sun", "15:00", "18:00")], True, ["hearing_loss_support"]),
    ("Leon", 24, "Berlin", ["German", "English"], ["football", "card games", "mountains"], [s("wed", "18:00", "21:00"), s("sat", "09:00", "12:00")], True, []),
    ("Halima", 21, "Mombasa", ["Swahili", "Arabic"], ["sewing", "poetry", "cooking"], [s("mon", "15:00", "18:00"), s("thu", "10:00", "13:00")], False, []),
    ("Tim", 20, "Stuttgart", ["German", "English"], ["coding", "football", "chess"], [s("fri", "17:00", "21:00")], False, []),
    ("Yusuf", 22, "Cologne", ["Turkish", "Arabic", "German"], ["football", "backgammon", "cooking"], [s("thu", "18:00", "21:00"), s("sun", "14:00", "18:00")], True, []),
    ("Lea", 21, "Munich", ["German", "English", "Italian"], ["films", "travel", "baking"], [s("tue", "09:00", "13:00"), s("thu", "14:00", "17:00")], True, ["dementia_experience"]),
    ("Moses", 25, "Kisumu", ["Luo", "Swahili", "English"], ["church music", "football", "fishing"], [s("sat", "09:00", "12:00"), s("sun", "14:00", "18:00")], True, ["hearing_loss_support"]),
    ("Sarah", 19, "Frankfurt", ["German", "English"], ["knitting", "reading", "cats"], [s("mon", "18:00", "21:00"), s("wed", "18:00", "21:00")], False, []),
    ("Ali", 23, "Berlin", ["Arabic", "Turkish", "German"], ["tea", "poetry", "films"], [s("fri", "14:00", "18:00")], True, []),
    ("Esther", 20, "Nairobi", ["Swahili", "Kikuyu", "English"], ["music", "dancing", "cooking"], [s("thu", "18:00", "21:00"), s("sat", "15:00", "18:00")], False, []),
    ("Max", 22, "Munich", ["German", "English"], ["history", "mountains", "chess"], [s("thu", "10:00", "13:00"), s("sun", "10:00", "13:00")], True, ["mobility_assistance"]),
    ("Linda", 24, "Hamburg", ["German", "English", "Polish"], ["sewing", "gardening", "music"], [s("tue", "15:00", "19:00")], True, []),
    ("Collins", 21, "Nakuru", ["Kikuyu", "Swahili", "English"], ["farming", "football", "radio"], [s("wed", "16:00", "19:00"), s("sat", "10:00", "13:00")], False, []),
    ("Julia", 20, "Berlin", ["German", "English", "Russian"], ["ballet", "poetry", "travel"], [s("mon", "10:00", "14:00")], False, []),
    ("Wafula", 23, "Nairobi", ["Swahili", "English"], ["coding", "debate", "chess"], [s("tue", "18:00", "21:00"), s("fri", "18:00", "21:00")], True, []),
    ("Emre", 24, "Munich", ["Turkish", "German", "English"], ["football", "music", "films"], [s("mon", "17:00", "20:00"), s("fri", "15:00", "18:00")], True, ["mobility_assistance"]),
    ("Clara", 22, "Munich", ["German", "English"], ["opera", "baking", "cats"], [s("wed", "10:00", "13:00"), s("sat", "10:00", "13:00")], True, ["hearing_loss_support", "dementia_experience"]),
    ("Akinyi", 20, "Kisumu", ["Luo", "Swahili", "English"], ["storytelling", "music", "church choir"], [s("fri", "10:00", "13:00"), s("sun", "10:00", "13:00")], False, []),
    ("Paul", 25, "Cologne", ["German", "English"], ["jazz", "trains", "photography"], [s("sat", "13:00", "17:00")], True, []),
    ("Rania", 21, "Frankfurt", ["Arabic", "German", "English"], ["cooking", "family", "films"], [s("thu", "15:00", "18:00"), s("sun", "15:00", "18:00")], False, []),
    ("Noah", 19, "Berlin", ["German", "English", "Swahili"], ["music", "travel", "basketball"], [s("wed", "14:00", "18:00")], False, []),
]

# ---------- pools for generated people ----------

# key: (cities, languages, senior names, volunteer names)
GROUPS = {
    "de": (["Munich", "Berlin", "Hamburg", "Cologne", "Frankfurt"], ["German"],
           ["Ursula", "Helmut", "Brigitte", "Werner", "Renate", "Gerhard", "Erika", "Manfred",
            "Hildegard", "Dieter", "Waltraud", "Horst", "Elfriede", "Guenter", "Irmgard", "Rolf"],
           ["Leonie", "Finn", "Hannah", "Anton", "Lena", "Marie", "Ben", "Emma", "Luca", "Elias",
            "Lara", "Laura", "Jan", "Lisa", "Moritz", "Johanna", "Niklas", "Charlotte", "Philipp",
            "Greta", "Jakob", "Ida", "Theo", "Carla", "Simon", "Frieda", "Erik", "Nele", "David",
            "Amelie", "Hendrik", "Pia", "Florian", "Svenja"]),
    "tr": (["Berlin", "Cologne", "Frankfurt", "Munich"], ["Turkish", "German"],
           ["Ayse", "Hasan", "Emine", "Mustafa"],
           ["Can", "Zeynep", "Deniz", "Selin", "Mert", "Ece", "Burak", "Melis", "Kerem", "Defne"]),
    "ar": (["Berlin", "Frankfurt", "Cologne"], ["Arabic", "German"],
           ["Fatima", "Mahmoud", "Samira"],
           ["Karim", "Layla", "Samir", "Yasmin", "Amir", "Rana", "Tarek"]),
    "ru": (["Berlin", "Hamburg"], ["Russian", "German"], ["Tatjana", "Wladimir"],
           ["Dmitri", "Katja", "Natalia", "Artem", "Polina"]),
    "pl": (["Hamburg", "Berlin"], ["Polish", "German"], ["Jadwiga", "Stanislaw"],
           ["Kacper", "Zofia", "Wiktoria", "Bartek", "Ola"]),
    "kd": (["Munich", "Berlin", "Frankfurt"], ["Swahili", "German"], [],
           ["Neema", "Imani", "Zuri", "Jabari"]),
    "ki": (["Nairobi", "Nakuru", "Othaya", "Nyeri"], ["Kikuyu", "Swahili"],
           ["Wanjiru", "Kariuki", "Nyambura", "Mwangi", "Muthoni", "Njoroge", "Wairimu", "Kimani"],
           ["Dennis", "Cynthia", "Ian", "Purity", "Victor", "Sharon", "Njambi", "Waweru",
            "Gathoni", "Kinyua", "Wangari", "Mugo", "Ciku", "Nduta", "Githinji", "Maina", "Njeru",
            "Waithera", "Karanja", "Wangui"]),
    "luo": (["Kisumu", "Siaya"], ["Luo", "Swahili"],
            ["Adhiambo", "Ochieng", "Awino", "Odhiambo"],
            ["Atieno", "Omondi", "Awuor", "Onyango", "Anyango", "Oduor", "Achola", "Okoth",
             "Apiyo", "Ouma", "Adongo", "Owino"]),
    "sw": (["Mombasa", "Kilifi", "Nairobi"], ["Swahili"],
           ["Mwanaisha", "Rashid", "Saida", "Juma", "Mariam"],
           ["Salim", "Rehema", "Hamisi", "Mwajuma", "Shaban", "Riziki", "Bahati", "Khadija",
            "Omari", "Asha", "Tumaini", "Nuru", "Zuberi"]),
    "kam": (["Machakos", "Kitui"], ["Kamba", "Swahili"],
            ["Mutua", "Mwende", "Nzioka"],
            ["Mutheu", "Kioko", "Ndinda", "Musyoka", "Mbithe", "Wambua"]),
    "luh": (["Kakamega", "Bungoma"], ["Luhya", "Swahili"],
            ["Wafula", "Nekesa", "Barasa"],
            ["Wekesa", "Nafula", "Simiyu", "Khaemba", "Makokha", "Naliaka"]),
    "so": (["Nairobi"], ["Somali", "Swahili", "English"],
           ["Halima", "Abdi", "Hawa"],
           ["Ayaan", "Hodan", "Yusuf", "Farah", "Sagal", "Deeqa", "Abdirahman"]),
}

# how many generated seniors and volunteers per group (40 + 110)
SENIOR_COUNTS = {"de": 12, "tr": 3, "ar": 3, "ru": 2, "pl": 2, "ki": 6, "luo": 3, "sw": 3,
                 "kam": 2, "luh": 2, "so": 2}
VOLUNTEER_COUNTS = {"de": 30, "tr": 9, "ar": 6, "ru": 4, "pl": 4, "kd": 4, "ki": 17, "luo": 10,
                    "sw": 10, "kam": 5, "luh": 5, "so": 6}

INTERESTS_COMMON = ["football", "music", "cooking", "gardening", "history", "news", "films",
                    "family", "travel", "poetry", "storytelling", "dancing", "walking", "birds"]
INTERESTS_DE = ["card games", "crossword puzzles", "opera", "baking", "trains", "knitting",
                "chess", "jazz", "backgammon", "tea"]
INTERESTS_KE = ["farming", "church choir", "draughts", "radio", "fishing", "sewing", "politics",
                "grandchildren"]
INTERESTS_YOUNG = ["coding", "video games", "basketball", "fashion", "photography", "debate",
                   "reading", "hiking"]

NEEDS = ["poor_eyesight", "hearing_loss", "wheelchair", "dementia", "sign_language"]
SKILLS = ["low_vision_support", "hearing_loss_support", "dementia_experience",
          "mobility_assistance", "sign_language"]

# how seniors are addressed when it differs from the first name
DISPLAY_NAMES = {"Herbert": "Herr Weber"}

DISTRICTS = {
    "Munich": ["Schwabing", "Haidhausen", "Sendling", "Pasing", "Giesing"],
    "Berlin": ["Kreuzberg", "Neukoelln", "Wedding", "Pankow", "Charlottenburg"],
    "Hamburg": ["Altona", "Eimsbuettel", "Barmbek", "Wandsbek"],
    "Cologne": ["Ehrenfeld", "Nippes", "Suedstadt", "Deutz"],
    "Frankfurt": ["Bornheim", "Sachsenhausen", "Bockenheim", "Nordend"],
    "Nairobi": ["Kasarani", "Westlands", "Eastlands", "Kawangware", "Langata"],
    "Mombasa": ["Likoni", "Nyali", "Old Town", "Kisauni"],
    "Kisumu": ["Nyalenda", "Kondele", "Manyatta"],
    "Nakuru": ["Bondeni", "Lanet", "Shabab"],
}

# how often each category is posted, Germany and Kenya
CATEGORY_WEIGHTS = {
    "Germany": {"chat": 15, "reading": 10, "tech": 10, "letters": 8, "visit": 12, "walk": 8,
                "errands": 8, "household": 7, "appointment": 6, "christmas": 9, "evening": 4,
                "event": 6},
    "Kenya": {"chat": 30, "reading": 15, "tech": 15, "letters": 14, "visit": 8, "walk": 5,
              "errands": 5, "household": 3, "appointment": 3, "christmas": 3, "evening": 2,
              "event": 3},
}

# category -> [(region, condition, title, description)]. region: de, ke or any.
# Placeholders: {name} {lang} {interest} {day} {org}. Conditions: see seed.template_fits.
TEMPLATES = {
    "chat": [
        ("any", None, "Weekly chat with {name}", "{name} enjoys a relaxed half hour of conversation. Ask about {interest} and how the week went."),
        ("any", None, "{name} would like to chat in {lang}", "{name} rarely gets to speak {lang} these days. A friendly voice once a week makes a big difference."),
        ("any", None, "Afternoon chat about {interest} with {name}", "{name} loves talking about {interest} and has plenty of stories to share."),
        ("any", "football", "Talk football with {name}", "{name} follows every match. Chat about the weekend results and the table."),
        ("any", None, "Christmas phone call with {name}", "The holidays are quiet for {name} this year. Share stories and Christmas plans."),
        ("de", None, "Coffee-time call with {name}", "{name} has a coffee at this time every day and would love some company on the line."),
        ("de", "migrant", "Chat in {lang} with {name}", "{name} moved to Germany decades ago and misses chatting in {lang}. Talk about home, food and family."),
        ("ke", None, "Say hello to {name} in {lang}", "{name} lives alone and rarely has visitors. A short call in {lang} would brighten the day."),
        ("ke", None, "Chat with {name} about the old days", "{name} likes hearing about young people's lives and telling stories from the past."),
    ],
    "reading": [
        ("any", "football", "Read the football results to {name}", "{name} cannot read the small print any more. Go through the weekend results and the table together."),
        ("any", None, "Read the newspaper aloud to {name}", "{name} likes to keep up with the news. Read a few articles and talk them over."),
        ("any", None, "Read a chapter of a book to {name}", "{name} is halfway through a novel but tires quickly. Read the next chapter aloud."),
        ("de", None, "Play a quiz game with {name}", "A gentle general knowledge quiz over video. {name} loves to win."),
        ("de", None, "Play cards over video with {name}", "{name} has a deck ready. A round of Rommé over video, rules explained on the way."),
        ("ke", None, "Read the church newsletter to {name}", "{name} misses church news since the eyes got weaker. Read this week's newsletter aloud."),
        ("ke", None, "Play draughts over video with {name}", "{name} has a board at home and a grandchild to move the pieces. Play a game together."),
    ],
    "tech": [
        ("any", None, "Show {name} how to video call the grandchildren", "{name} has a new tablet and wants to see the grandchildren. Walk through the video call app step by step."),
        ("any", None, "Make the phone text bigger for {name}", "{name} struggles to read the phone screen. Adjust the font size and ringtone volume together."),
        ("any", None, "Set up voice messages with {name}", "{name} finds typing hard. Show how to send voice messages to family."),
        ("de", None, "Online banking basics for {name}", "Explain how the bank app works. Never ask for or type in a PIN, {name} does that alone."),
        ("de", None, "Help {name} book a train ticket online", "{name} wants to visit family for Christmas. Go through the booking site together."),
        ("ke", None, "Show {name} how to video call family abroad", "Family in Canada wants to see {name}. Help set up a video call and try the first one together."),
        ("ke", None, "Help {name} use mobile money safely", "{name} wants to send money to family by phone. Explain the steps and how to spot scams. Never ask for the PIN."),
    ],
    "letters": [
        ("de", "migrant", "Translate a letter from the health insurance for {name}", "{name} received a letter in German and is not sure what it says. Translate it into {lang} and explain."),
        ("de", "migrant", "Help {name} understand a letter from the city", "An official letter arrived. Read it together and explain it in {lang}. No legal advice."),
        ("de", None, "Help {name} fill in a pension form", "Go through the form together and explain each question. {name} decides what to write."),
        ("any", None, "Write Christmas cards with {name}", "{name} dictates, you write. Cards for family and old friends, sent by post."),
        ("any", None, "Help {name} write to an old friend", "{name} wants to reconnect with a school friend. Help put it into a warm letter."),
        ("ke", None, "Explain a hospital letter to {name}", "{name} got a letter from the hospital and wants to understand it. Explain, do not advise."),
        ("ke", None, "Help {name} write a letter to the county office", "{name} needs to ask about a document. Help put the letter into clear words. No legal or money decisions."),
    ],
    "visit": [
        ("any", None, "Coffee and a chat with {name}", "Drop by for coffee and conversation. {name} enjoys talking about {interest}."),
        ("any", None, "Afternoon company for {name}", "{name} spends most afternoons alone. An hour of company and a game of cards would be lovely."),
        ("de", None, "Look through photo albums with {name}", "{name} has boxes of old photos and loves telling the stories behind them."),
        ("de", "carehome", "Visit {name} at the care home", "Staff say {name} lights up with visitors. Meet in the common room for an hour."),
        ("ke", None, "Visit {name} for tea", "Sit with {name} for tea and stories. The coordinator will explain the way."),
    ],
    "walk": [
        ("any", "wheelchair", "Wheelchair outing in the park with {name}", "{name} would love some fresh air. Push the wheelchair along flat paths in the park nearby."),
        ("any", None, "Slow walk around the neighbourhood with {name}", "A slow walk with a stop on a bench. Go at {name}'s pace."),
        ("de", None, "Walk the dog with {name}", "The dog needs a longer walk than {name} can manage alone. Go together."),
        ("de", None, "Feed the ducks at the lake with {name}", "A short outing to the lake. {name} brings the bread, you bring the company."),
        ("ke", None, "Walk to the market with {name}", "{name} likes to see the market but should not go alone. Walk there and back together."),
    ],
    "errands": [
        ("any", None, "Pick up {name}'s prescription at the pharmacy", "The prescription is ready. Pick it up and bring it over. {name} pays the pharmacy, never you."),
        ("any", None, "Post a parcel for {name}", "A Christmas parcel for the grandchildren needs to go to the post office. {name} pays the postage."),
        ("de", None, "Weekly grocery shopping for {name}", "The shopping list is ready. {name} pays the shop directly, keep the receipt."),
        ("de", None, "Return library books for {name}", "Three books are due back. Return them and pick up the ones on hold."),
        ("ke", None, "Buy groceries at the market for {name}", "{name} has a short list for the market. {name} pays, you carry."),
    ],
    "household": [
        ("any", None, "Water and repot plants with {name}", "The plants need bigger pots. Light work and good company."),
        ("any", None, "Sort old papers with {name}", "{name} wants to tidy a cupboard of old papers. Help sort, {name} decides what to keep."),
        ("de", None, "Help {name} hang new curtains", "New curtains need hanging. A two-step ladder at most."),
        ("de", None, "Change light bulbs for {name}", "Two bulbs are out in the hallway. Bulbs only, no electrical work."),
        ("ke", None, "Help {name} tidy the garden", "Light weeding and watering in the garden. No heavy lifting."),
    ],
    "appointment": [
        ("any", None, "Accompany {name} to the bank", "{name} has an appointment at the bank. You come along for company, {name} decides."),
        ("de", None, "Go with {name} to the doctor", "{name} has a check-up and feels calmer with company. You accompany, {name} and the doctor decide."),
        ("de", None, "Accompany {name} to the town hall", "{name} needs a new ID card. Wait together and help find the right office."),
        ("de", "eyesight", "Accompany {name} to the eye doctor", "After the drops {name} cannot see well. Walk there and back together."),
        ("ke", None, "Go with {name} to the clinic", "{name} has a clinic appointment. Help with the queue and keep company."),
    ],
    "christmas": [
        ("any", None, "Decorate the Christmas tree with {name}", "{name} has the decorations ready but cannot reach the top. Decorate together, short ladder only."),
        ("de", None, "Help {name} hang the Christmas lights", "{name} wants the window lights up before the next Advent Sunday. Two-step ladder at most."),
        ("de", None, "Bake Christmas biscuits with {name}", "{name} has an old family recipe for Plaetzchen. Bake a tray together."),
        ("de", None, "Go to the Christmas market with {name}", "{name} has not been to the Christmas market in years. A slow stroll, mulled wine optional."),
        ("ke", None, "Help {name} get ready for Christmas visitors", "Family is coming home for Christmas. Help {name} decorate and plan the meal."),
    ],
    "evening": [
        ("any", None, "Keep {name} company on {day} evening", "{name} does not like being alone in the evenings. Watch TV, chat or play cards. Non-medical only."),
        ("de", None, "Board games evening with {name}", "{name} loves board games but has nobody to play with after dinner. Non-medical only."),
        ("ke", None, "Evening company for {name} while the family is out", "The family has an evening function. Sit with {name} until they are back. Non-medical only."),
    ],
    "event": [
        ("de", "carehome", "Help at the care home Christmas party", "{org} hosts its Christmas party. Serve cake and sit with residents like {name}."),
        ("de", "carehome", "Music afternoon at the care home", "Sing along to the old songs and keep residents like {name} company."),
        ("de", "carehome", "Bingo afternoon with {name} and friends", "Help call numbers and cheer on the winners at {org}."),
        ("ke", None, "Help at the elders' Christmas lunch", "{org} holds a Christmas lunch for elders. Help serve and keep {name} company."),
    ],
}

JENA_EVENING = (
    "Keep Jena company on {day} evening while her daughter works a night shift",
    "Jena's daughter works nights at the hospital. Keep Jena company until she is settled for the night. Non-medical: no medication or personal care, her daughter stays reachable by phone.",
)

# fmt: on

# fmt: off
# hand-written open tasks: senior -> [(category, title, description)]
SPECIAL_TASKS = {
    "Herbert": [
        ("reading", "Read the football results to Herr Weber", "Herr Weber follows FC Bayern but cannot read the small print any more. Go through the results and the table together."),
        ("christmas", "Help Herbert hang his Christmas lights", "Herbert wants his window lights up for Advent. He directs from his wheelchair, you do the reaching. Two-step ladder at most."),
    ],
    "Fatma": [
        ("errands", "Pick up Fatma's prescription at the pharmacy", "The prescription is ready at the pharmacy around the corner. Fatma pays the pharmacy, never you."),
    ],
    "Wanjiku": [
        ("tech", "Show Wanjiku how to video call her grandson in Canada", "Wanjiku's grandson moved to Canada and she has never seen his flat. Help set up a video call on her phone and try it together."),
    ],
    "Grace": [
        ("visit", "Visit Grace for tea", "Grace loves company and a cup of chai. Sit with her for an hour and talk about football and her garden."),
    ],
}
GRACE_CHAT = ("Weekly Swahili chat with Grace", "Grace, 79, lives alone near Nairobi and loves football. Chat in Swahili about her week and the latest matches. Her eyesight is poor, so a phone or video call is perfect.")
# fmt: on
