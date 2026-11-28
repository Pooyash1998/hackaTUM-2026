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
    "Kilifi": (-3.630, 39.849),
}

GERMANY = {"Munich", "Berlin", "Hamburg", "Cologne", "Frankfurt", "Stuttgart"}

# name, organisation, country, visit radius km, cities they cover
COORDINATORS = [
    ("Wanjiru Kamau", "Nairobi Elder Care Network", "Kenya", 30,
     ["Nairobi", "Kiambu", "Thika", "Nakuru", "Othaya", "Nyeri"]),
    ("Petra Huber", "Seniorenheim Sonnenhof Muenchen", "Germany", 15, ["Munich", "Stuttgart"]),
    ("Jonas Becker", "Nachbarschaftshilfe Berlin", "Germany", 20, ["Berlin"]),
    ("Fatuma Ali", "Mombasa Wazee Support", "Kenya", 25, ["Mombasa", "Kilifi"]),
    ("Daniel Ouma", "Kisumu Lakeside Elders", "Kenya", 30, ["Kisumu", "Siaya"]),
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

# name, description, icon, price, stock (all funded by IMC)
REWARDS = [
    ("Mobile data bundle", "10 GB of mobile data", "data", 30, 500),
    ("School supplies", "Books, pens and a backpack", "supplies", 50, 300),
    ("Online course fees", "Fees for one online course of your choice", "course", 120, 100),
    ("Tablet", "A 10-inch tablet for school and video calls", "tablet", 300, 40),
    ("Laptop", "A refurbished laptop for studying", "laptop", 800, 10),
]
# weights for past redemptions, same order as REWARDS
REWARD_WEIGHTS = [35, 28, 14, 17, 6]


def s(day, start, end):
    return {"day": day, "start": start, "end": end}


# first_name, age, city, languages, interests, needs, preferred slots (local time)
SENIORS = [
    ("Grace", 79, "Kiambu", ["Swahili", "Kikuyu"], ["football", "radio dramas", "gardening"], ["poor_eyesight"], [s("thu", "14:00", "17:00")]),
    ("Herr Weber", 84, "Munich", ["German"], ["chess", "history", "football"], ["wheelchair"], [s("tue", "15:00", "17:00"), s("thu", "10:00", "12:00")]),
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
}

# how many generated seniors and volunteers per group (40 + 110)
SENIOR_COUNTS = {"de": 16, "tr": 4, "ar": 3, "ru": 2, "pl": 2, "ki": 8, "luo": 4, "sw": 5}
VOLUNTEER_COUNTS = {"de": 34, "tr": 10, "ar": 7, "ru": 5, "pl": 5, "kd": 4, "ki": 20, "luo": 12,
                    "sw": 13}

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

# fmt: on
