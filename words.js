/**
 * ==============================================================================
 * ISSB PREPARATION PORTAL - WORD ASSOCIATION TEST (WAT) WORD SETS
 * ==============================================================================
 * All 17 authentic ISSB WAT sets (1,700 total words) are organized below so you
 * can easily view, edit, or customize any word directly in this code.
 *
 * - Sets 1 to 15: Standard Sets (Randomly mixed positive, neutral, and negative words)
 * - Negative Sets 1 & 2: Dedicated pure negative word sets
 * - Each set contains exactly 100 simple, everyday words checking Officer Like Qualities (OLQ).
 * - All words across all sets are automatically synchronized for tests and practice.
 * ==============================================================================
 */

// ==========================================
// 1. WAT WORD SETS (VIEW & EDIT HERE)
// ==========================================
const ISSB_WORD_SETS = {
  // ----------------------------------------------------
  // WAT Set 1 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-1": {
    name: "WAT Set 1",
    category: "standard",
    count: 100,
    words: [
      "Frontier", "Result", "News", "Persuade", "Lie", "Concern", "Expose", "Tube", "Pride", "Office",
      "Slap", "Great", "Lonely", "Extend", "Grit", "Glorious", "Lift", "Pray", "Carry", "Reliable",
      "Routine", "Flower", "Chief", "Health", "Collapse", "Beat", "Stage", "Fresh", "Decay", "Counsel",
      "System", "Upset", "Fellow", "Enhance", "Hopeful", "Famous", "General", "Genuine", "Close", "Tragedy",
      "Torture", "Distrust", "Compete", "Curious", "Rock", "Deep", "Defeat", "Observe", "Cousin", "Perform",
      "Aircraft", "Atom", "Detain", "Disgrace", "Harbor", "Jolt", "Unsafe", "Interest", "Fragile", "Sign",
      "Music", "Defend", "Host", "Quick", "Research", "Habit", "Own", "Hardwork", "Certain", "Judge",
      "Arrange", "Eternal", "Found", "Weather", "Hear", "Action", "Event", "Sofa", "Summer", "Recover",
      "Grass", "Gleam", "Mount", "Victory", "Repair", "Unlawful", "Decision", "Admire", "Cause", "Meal",
      "Holiday", "Ring", "Consent", "Torch", "Night", "Option", "Supply", "Open", "Land", "Debate",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 2 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-2": {
    name: "WAT Set 2",
    category: "standard",
    count: 100,
    words: [
      "Evidence", "Funeral", "Drown", "Foot", "Bean", "Reach", "Pace", "Conflict", "Drunk", "Jacket",
      "Stock", "Cart", "Favor", "Rain", "Mental", "Repeat", "Regret", "Explain", "Plenty", "Exact",
      "Bike", "Yielding", "Court", "Cook", "Money", "Hostile", "Treat", "Gang", "Well", "Instruct",
      "Clarity", "Proof", "Begin", "Kettle", "Party", "Grow", "Refuge", "Crisis", "Stick", "Resource",
      "Lively", "Connect", "Unlucky", "Pocket", "Oppose", "Shot", "Front", "Dispute", "Quit", "Outlaw",
      "Equip", "Girl", "Steel", "Pick", "Woman", "Bound", "Radar", "Rapid", "Bloom", "Row",
      "Button", "Solution", "Prize", "Mat", "Persist", "Welcome", "Director", "Hearty", "Salute", "Solitary",
      "Occasion", "Rabbit", "Familiar", "Fond", "Height", "Wool", "Proud", "Ask", "Meet", "Foe",
      "Inform", "Peaceful", "Foresee", "Effect", "Stain", "Answer", "Stove", "Fort", "Spoon", "Bad",
      "Public", "Trust", "Scene", "Last", "Speak", "Despair", "Furor", "Special", "Future", "Happen",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 3 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-3": {
    name: "WAT Set 3",
    category: "standard",
    count: 100,
    words: [
      "Enable", "Zero", "Purse", "Reaction", "Light", "Able", "Price", "Motion", "Regard", "Van",
      "Tail", "Track", "Shield", "Love", "Idle", "Combine", "Mud", "Develop", "Calm", "Call",
      "Resign", "Blind", "Person", "Hunger", "Year", "Fury", "Hardy", "Balance", "Right", "Costly",
      "Soup", "Motivate", "Eat", "Popular", "Watch", "Attempt", "Corn", "Screen", "Week", "Record",
      "Conquer", "Express", "Attain", "Enormous", "Clever", "Warn", "Army", "Village", "Enforce", "Skin",
      "Slow", "Mind", "Bite", "Boat", "Pursue", "Rule", "Exert", "Faithful", "Human", "Hill",
      "Net", "Thing", "Enter", "Burn", "Imagine", "Series", "Region", "Collar", "Worrying", "Wind",
      "Yield", "Prince", "Dress", "Son", "Knee", "Window", "Nest", "Ready", "Rally", "Root",
      "Minute", "Polite", "Attack", "Student", "Winter", "Cover", "Cherry", "Fortune", "Log", "Hesitate",
      "Face", "Tomato", "Trophy", "Dare", "Desire", "Goal", "Accept", "Glass", "Second", "Home",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 4 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-4": {
    name: "WAT Set 4",
    category: "standard",
    count: 100,
    words: [
      "Operate", "Grand", "Coin", "Pass", "Stupid", "Full", "Entire", "Arrived", "Straw", "Farewell",
      "Armor", "Society", "Room", "Cash", "Skirt", "Pleasant", "Finance", "Sword", "Gesture", "Project",
      "Unjust", "Charity", "Build", "Navy", "Book", "Expert", "Walk", "Frown", "Breeze", "Factory",
      "Critic", "Officer", "Decide", "Steam", "Stab", "Task", "Energy", "Branch", "Parade", "Equal",
      "Calamity", "Battle", "Remember", "Campaign", "Modern", "Attract", "Faith", "Flame", "Dry", "Trap",
      "Leave", "Border", "Cup", "People", "Tank", "Top", "Estimate", "Tension", "Citizen", "Approve",
      "Real", "Drama", "Sheep", "Slave", "Hinder", "Dust", "Flag", "Surround", "Bull", "Fern",
      "Eagle", "Alive", "Schedule", "Soil", "Succeed", "Choke", "Stone", "Honor", "Obtain", "Teacher",
      "Break", "Friend", "Female", "Period", "Differ", "Mango", "Find", "Nation", "Soft", "Active",
      "Nice", "Muddy", "Reveal", "Hire", "Moment", "Ambition", "Creek", "Force", "Award", "Engage",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 5 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-5": {
    name: "WAT Set 5",
    category: "standard",
    count: 100,
    words: [
      "Trial", "Change", "Design", "Careful", "Pay", "Past", "Cruelty", "Arise", "Truck", "Diligent",
      "Glad", "Link", "Race", "Primary", "Sit", "Glance", "Pig", "Mistake", "Memory", "Tactics",
      "Grateful", "Time", "Gain", "Strong", "Greet", "Expel", "Shirt", "Bullet", "Wide", "Figure",
      "City", "Fence", "String", "Mark", "Expense", "Safe", "Troop", "Triumph", "Deal", "Bruise",
      "Bother", "Select", "Message", "Role", "Search", "Permit", "Cope", "Guess", "Purpose", "Usual",
      "Word", "Endeavor", "Jar", "Disaster", "Apple", "Guardian", "Take", "Hat", "Empty", "Parent",
      "Bridge", "Compare", "Wheel", "Guard", "Prepare", "Tone", "Training", "Start", "Rope", "Jealous",
      "Prefer", "Reserve", "Morality", "Float", "Missile", "Pleasure", "Target", "Clash", "Dominate", "Grape",
      "Blunder", "Execute", "Misery", "Vase", "Nail", "Extreme", "Ease", "Entry", "Sled", "Nervous",
      "Easy", "Wear", "Reward", "Negative", "Fast", "Choice", "Chaos", "Cable", "Farm", "Part",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 6 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-6": {
    name: "WAT Set 6",
    category: "standard",
    count: 100,
    words: [
      "Heroism", "Near", "Smile", "Axe", "Today", "Wall", "Daily", "Wise", "Relief", "Whole",
      "Honestly", "Set", "Pot", "Prompt", "Youth", "Since", "Shore", "Reform", "Writer", "Tub",
      "Conclude", "Unfair", "Respect", "Clear", "Corner", "Report", "Replace", "Merry", "Depth", "Farmer",
      "Improve", "Heir", "Still", "Trench", "Strength", "Earn", "Shine", "Brief", "Lake", "Clock",
      "Terror", "Glove", "Will", "Sudden", "Faint", "Joy", "Banner", "Valley", "Deny", "Carpet",
      "Neat", "Grain", "Sloth", "Civil", "Cake", "Vigilant", "Forest", "Patient", "Support", "Dominant",
      "Feel", "Storm", "Violence", "Soon", "Deserve", "Middle", "Lemon", "Hostage", "Hate", "Faculty",
      "Tulip", "Compel", "Guest", "Head", "Vicious", "Act", "Goat", "Champion", "Work", "Examine",
      "God", "Die", "Generous", "Manage", "Center", "Forward", "Talk", "Sink", "Feed", "Chin",
      "Roof", "Foul", "Steady", "Contain", "Adapt", "Plane", "Coach", "Test", "Climb", "Greed",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 7 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-7": {
    name: "WAT Set 7",
    category: "standard",
    count: 100,
    words: [
      "Blessing", "Drive", "Pure", "Natural", "Thief", "Busy", "Step", "Make", "Value", "Live",
      "Pepper", "Mine", "Strain", "Breach", "Tiger", "Draft", "Coast", "Reply", "Flight", "Fair",
      "Helper", "Measure", "Fancy", "Unite", "Send", "Pants", "Civic", "Ahead", "Serious", "Positive",
      "Puzzle", "Camel", "Duty", "Meeting", "Curse", "Mix", "Vanish", "Cow", "Conduct", "Gate",
      "Picture", "Boy", "Suit", "Smart", "Hammer", "Ally", "Handle", "Reality", "Soul", "Blow",
      "Police", "React", "Mask", "Quake", "Hook", "Voice", "Plague", "Tough", "Leak", "Place",
      "Agony", "Mission", "Spring", "Convince", "Eager", "Wait", "Official", "Airforce", "Plan", "Function",
      "Tall", "Major", "Horror", "Humble", "Vine", "Recruit", "Gold", "Stolen", "Complete", "Shell",
      "National", "Withdraw", "Settle", "Apply", "Response", "Native", "Silent", "Spend", "Freeze", "Goose",
      "Fit", "Mountain", "Sinful", "Lion", "Mirror", "Cowardly", "Wound", "Feat", "Toy", "Dish",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 8 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-8": {
    name: "WAT Set 8",
    category: "standard",
    count: 100,
    words: [
      "Opinion", "Broad", "Wolf", "Road", "Athlete", "Composed", "Ox", "Manner", "Scout", "Help",
      "Growth", "Wing", "Wisdom", "Fame", "Cloth", "Pain", "Fork", "Group", "Strategy", "Skill",
      "Modest", "Shout", "Neighbor", "Monster", "Flow", "Ruler", "Put", "Weaken", "Mill", "Victim",
      "Corrupt", "Nature", "Fix", "Achieve", "Line", "Contest", "Early", "Excuse", "Kind", "Lame",
      "Tear", "Number", "Finish", "Big", "Depart", "Page", "Happy", "Disease", "Hand", "Pressure",
      "West", "Decisive", "Ethics", "Art", "Survive", "Cost", "Need", "Prime", "Element", "Refrain",
      "Patrol", "Staff", "Talent", "Fierce", "Team", "Rug", "Simple", "Rumor", "Fighter", "Beloved",
      "Sentry", "Blade", "Leaf", "Example", "Read", "Save", "Star", "Tackle", "Tile", "Position",
      "Island", "Innovate", "Cotton", "Violent", "Player", "Market", "Weep", "Ideal", "Invite", "Final",
      "Mercy", "Enemy", "Route", "Defence", "Journey", "Heart", "Free", "Exhibit", "Story", "Brother",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 9 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-9": {
    name: "WAT Set 9",
    category: "standard",
    count: 100,
    words: [
      "Carrot", "Prove", "Nobility", "Model", "Culture", "Silver", "Success", "Horse", "Consult", "Plow",
      "Movement", "Dear", "Seize", "Metal", "Fire", "Practice", "Birth", "Sorrow", "Think", "Glide",
      "Crowd", "Rose", "Caution", "Pest", "Tour", "Nerve", "Swift", "Fulfill", "Current", "Receive",
      "Gun", "Depend", "Remedy", "Cease", "Prisoner", "Firm", "Planet", "Share", "Normal", "Single",
      "Disgust", "Protect", "Merit", "Discover", "Driver", "Course", "Sure", "Pioneer", "Write", "Guidance",
      "Field", "Defect", "Stamina", "Rail", "Draw", "Speech", "Assist", "Recent", "Machine", "Bury",
      "Form", "Knight", "Basic", "Care", "Creation", "Sun", "Green", "Aim", "Worthy", "Limit",
      "Water", "Strike", "Brick", "Healthy", "Stand", "Resist", "Logic", "Glory", "Lesson", "Long",
      "River", "Possible", "Adopt", "Shoot", "Behavior", "Score", "Rough", "Boundary", "Earth", "Wood",
      "Frog", "Promise", "Life", "Thread", "Fracture", "Continue", "Commend", "Giant", "Pond", "Sluggish",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 10 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-10": {
    name: "WAT Set 10",
    category: "standard",
    count: 100,
    words: [
      "Ashamed", "Wife", "Listen", "Passage", "Moral", "Fearful", "Gather", "Combat", "North", "House",
      "Weary", "Best", "Labor", "Small", "Large", "Excite", "Courage", "Hope", "Trade", "Title",
      "Base", "Fret", "Grieve", "Soldier", "Vision", "Disagree", "Motor", "Hatred", "Educate", "Commit",
      "Provide", "Oppress", "Insist", "Hang", "Present", "Cannon", "Physical", "Palace", "Boost", "Service",
      "Bold", "Paper", "Handsome", "Tell", "Mourn", "Ignorant", "Quality", "Haste", "Govern", "Sense",
      "Match", "Origin", "Friendly", "Win", "Rifle", "Style", "Science", "Election", "Sand", "Salt",
      "Career", "Defy", "Stream", "Cloud", "Ascend", "Owl", "Neutral", "Resent", "Agree", "Give",
      "Belief", "Decline", "Young", "Hurt", "Regarded", "Sour", "Arrive", "Destiny", "Try", "Senior",
      "Wonder", "Zebra", "Earnest", "Soap", "Villain", "Blood", "Bravery", "Safety", "King", "Sock",
      "Explore", "Advance", "Program", "Firing", "Sport", "Point", "Numb", "Pack", "Poison", "Exchange",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 11 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-11": {
    name: "WAT Set 11",
    category: "standard",
    count: 100,
    words: [
      "Jungle", "Rank", "Wire", "Keep", "Street", "Clean", "Accident", "Grade", "Devote", "Radio",
      "Traitor", "Seat", "Honest", "Lead", "Freedom", "Pair", "Barrier", "Warning", "Visit", "Perfect",
      "Brain", "Chick", "Swim", "Power", "Hobby", "Explode", "Fruit", "Master", "Surprise", "Beauty",
      "Hardship", "Learn", "Doctor", "Class", "Delight", "Many", "Fleet", "Fox", "Defiance", "Spirit",
      "Drag", "Grasp", "Store", "Flute", "Demand", "Cure", "Formal", "Straight", "Consider", "Crush",
      "White", "Sky", "Martyr", "Pilot", "Grip", "Captive", "Insult", "Show", "Pencil", "Much",
      "Forever", "Mother", "Stubborn", "Question", "Rigid", "Upright", "Dawn", "Spread", "Security", "Captain",
      "Glow", "Dismiss", "Zeal", "Kite", "Dictator", "Follow", "Guide", "Standard", "Sincere", "Rest",
      "Train", "Grace", "Ship", "Idea", "Careless", "Leader", "Cinema", "First", "Sight", "Loyalty",
      "College", "End", "Stagger", "Bond", "Knot", "Post", "Self", "Poor", "Notice", "Proper",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 12 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-12": {
    name: "WAT Set 12",
    category: "standard",
    count: 100,
    words: [
      "Patriot", "Source", "Heaven", "Food", "Gave", "Table", "Wave", "Vote", "Gift", "Better",
      "Fine", "Bag", "March", "Stop", "Harm", "Horn", "Helpless", "Town", "Fearless", "Term",
      "Criminal", "See", "Engine", "Helpful", "Rescue", "Benefit", "Trail", "Bring", "Correct", "Smuggle",
      "Outpost", "Sing", "Raise", "Variety", "Slip", "Now", "Drum", "Gallant", "Jump", "Joint",
      "History", "Thought", "World", "Aware", "Offer", "Valor", "Behave", "Bowl", "Grant", "Level",
      "Dedicate", "Warm", "Doctrine", "Punctual", "Clumsy", "Sea", "Excel", "Camp", "Destroy", "Foster",
      "Gradual", "Disguise", "Jealousy", "Luck", "Doubtful", "Toward", "Next", "Count", "Confront", "Scold",
      "Monkey", "Liberty", "Obey", "Rise", "Cheese", "Foreign", "Cry", "Circle", "Expect", "Increase",
      "Heroic", "Flash", "Suitable", "Scheme", "Range", "Bright", "Tool", "Stay", "Sail", "Produce",
      "Map", "Matter", "Truth", "Whistle", "Liar", "Product", "Alone", "Brush", "Useful", "Common",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 13 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-13": {
    name: "WAT Set 13",
    category: "standard",
    count: 100,
    words: [
      "Custom", "Clay", "Cave", "Unity", "Dull", "Nut", "Solve", "Rhythm", "Fact", "Reflect",
      "Same", "Tent", "Onion", "Belt", "Building", "Tower", "Severe", "Fish", "Moon", "Frame",
      "Play", "Esteem", "Attend", "Together", "Darkness", "Heal", "Return", "Harmony", "Remind", "Wish",
      "Harvest", "Smash", "Way", "Endure", "Suggest", "Company", "Size", "Mature", "Praise", "Path",
      "Overcome", "Crucial", "Plain", "Teach", "Section", "Member", "Far", "Medal", "Resolve", "Deer",
      "Seed", "Respond", "Employ", "Chimney", "Desk", "Solid", "Ignore", "Wreck", "Chest", "Gross",
      "Fly", "Brave", "Card", "Key", "Shade", "Lose", "True", "Chance", "Regular", "Thank",
      "Chalk", "Effort", "Daring", "Awake", "Peace", "Discuss", "Shift", "Failure", "Wild", "Finger",
      "Relax", "Capable", "Sister", "Garden", "Surface", "Note", "Join", "Vigor", "Squad", "Box",
      "Oar", "Laugh", "Use", "Dim", "Touch", "Credit", "Run", "Law", "Iron", "Dirt",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 14 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-14": {
    name: "WAT Set 14",
    category: "standard",
    count: 100,
    words: [
      "Keen", "Hold", "High", "Game", "Knife", "Dignity", "Know", "Drink", "Song", "Organize",
      "Capacity", "Candle", "Weakness", "Brace", "Catch", "Content", "Ability", "State", "Constant", "Father",
      "Conceal", "Fun", "Wagon", "Fund", "Fitness", "Ride", "Donate", "Zone", "Silk", "Peril",
      "Study", "Economy", "Sleep", "Kitten", "Bear", "Complain", "Skilled", "Pen", "Empathy", "Charm",
      "Religion", "Policy", "Bread", "Lamp", "Armed", "Site", "Assemble", "Press", "Charge", "Season",
      "Please", "Push", "Comfort", "Chain", "Coward", "Plate", "Rival", "Choose", "Noble", "Reason",
      "South", "Exercise", "Deed", "Believe", "Bush", "Pan", "Marine", "Spot", "Progress", "Snake",
      "Forget", "Want", "Roll", "Unit", "Sensible", "Kick", "Enjoy", "Promote", "Complex", "Butter",
      "Dream", "Worker", "Cool", "Belong", "Appoint", "View", "Direct", "Advice", "Annoy", "Handy",
      "Builder", "Justice", "Good", "Gentle", "Abuse", "Cheer", "Vandal", "Square", "Illness", "Comb",
    ],
  },

  // ----------------------------------------------------
  // WAT Set 15 (100 Words - Random Mixed Everyday Words)
  // ----------------------------------------------------
  "wat-set-15": {
    name: "WAT Set 15",
    category: "standard",
    count: 100,
    words: [
      "Contract", "Duck", "Reckless", "Get", "Unable", "Mighty", "Elect", "Cheerful", "Drain", "Deliver",
      "Shop", "Patience", "Child", "Jury", "Murder", "Tried", "Print", "Move", "Name", "Sympathy",
      "Loyal", "Folly", "Release", "Distance", "Yard", "Space", "Scale", "Secure", "Ground", "Absolute",
      "Tree", "Bless", "Edge", "Look", "Appeal", "Pipe", "Like", "Remain", "Scared", "Alert",
      "Check", "Empire", "Defense", "Travel", "New", "Fatal", "School", "Morning", "Rich", "Focus",
      "Just", "Peak", "Blanket", "Shoe", "Heat", "Urge", "Disorder", "Quiet", "Seek", "Silence",
      "Elevate", "Powerful", "Weak", "Station", "Plant", "Unrest", "Family", "Honesty", "Cross", "Door",
      "Humor", "Football", "Partner", "Copper", "Wicked", "Worth", "Round", "Inspire", "Cage", "Bucket",
      "Sound", "Eye", "Capture", "Sailor", "Private", "Casualty", "Method", "Rust", "Speed", "Military",
      "Pardon", "Mad", "Forgive", "Lovely", "Thrive", "Kindness", "Declare", "Slander", "Milk", "Secret",
    ],
  },

  // ----------------------------------------------------
  // Negative Set 1 (100 Words - Pure Simple Negative Words)
  // ----------------------------------------------------
  "wat-neg-1": {
    name: "Negative Set 1",
    category: "negative",
    count: 100,
    words: [
      "Dark", "Vain", "Anger", "Bored", "Prison", "Trick", "Divide", "Dying", "Obstacle", "Threaten",
      "Block", "Cruel", "Hasty", "Rude", "Dirty", "Scream", "Broken", "Malice", "Bleak", "Mischief",
      "Error", "Cheat", "Risk", "Narrow", "Rotten", "Sore", "Prey", "Doubt", "Poverty", "Crooked",
      "Disturb", "Deceit", "Sad", "Hole", "Kill", "Mess", "Revenge", "Halt", "Scare", "False",
      "Groan", "Nasty", "Fall", "Gloom", "Dread", "Grudge", "Uneasy", "Offend", "Worry", "Ill",
      "Robber", "Nonsense", "Fake", "Dump", "Fear", "Lost", "Smoke", "Crack", "Sickness", "Guilt",
      "Suffer", "Flood", "Restless", "Tremble", "Grave", "Rob", "Stiff", "Bitter", "Damage", "Outrage",
      "Dumb", "Problem", "Trouble", "Harsh", "Sting", "Stumble", "Short", "Wrong", "Hateful", "Sick",
      "Fright", "Fever", "Limp", "Deaf", "Cut", "Shrink", "Feud", "Worse", "Confuse", "Crazy",
      "Junk", "Stroke", "Suicide", "Burst", "Steal", "Loss", "Worst", "Awkward", "Spoil", "Afraid",
    ],
  },

  // ----------------------------------------------------
  // Negative Set 2 (100 Words - Pure Simple Negative Words)
  // ----------------------------------------------------
  "wat-neg-2": {
    name: "Negative Set 2",
    category: "negative",
    count: 100,
    words: [
      "Fault", "Raid", "Flee", "Sin", "Blame", "Hide", "Riot", "Danger", "Invasion", "Ugly",
      "Scorn", "Perish", "Stress", "Loud", "Menace", "Noise", "Bomb", "Kidnap", "Tyrant", "Stale",
      "Crash", "Jail", "Panic", "Insecure", "Penalty", "Rage", "Lock", "Distress", "Ruin", "Ghost",
      "Bribe", "Crime", "Urgent", "Greedy", "Darken", "Sleepy", "Fight", "Quarrel", "Waste", "Angry",
      "Punish", "Filthy", "Flaw", "Shaky", "Spill", "Grief", "Beg", "Evil", "Reject", "Shame",
      "Bleed", "Hopeless", "Delay", "Sly", "Guilty", "Yell", "Grim", "Unhappy", "Shock", "Refuse",
      "Drop", "Cold", "Threat", "Fool", "Fail", "Heavy", "Solitude", "Dislike", "Burden", "Spite",
      "Pity", "Tears", "War", "Escape", "Late", "Hazard", "Risky", "Struggle", "Stall", "Hard",
      "Unfit", "Mislead", "Hollow", "Neglect", "Starve", "Lazy", "Dead", "Shatter", "Arrest", "Gap",
      "Strict", "Tired", "Death", "Lawless", "Envy", "Hungry", "Weapon", "Lack", "Injury", "Anxious",
    ],
  },

};

// ==========================================
// 2. ALL UNIQUE WAT WORDS & DICTIONARY
// ==========================================
// Automatically collects all 1,700 words across all sets so any edit above immediately takes effect
const ALL_AUTHENTIC_ISSB_WORDS = [];
for (const _setKey in ISSB_WORD_SETS) {
  ALL_AUTHENTIC_ISSB_WORDS.push(...ISSB_WORD_SETS[_setKey].words);
}

const WAT_DICTIONARY = {};

// 2. PICTURE STORY TEST (PPDT / TAT)
// 48 Authentic ISSB Ambiguity Picture Stories (12 Sets of 4 + PS-24 Final Practice)
// ==========================================
const ISSB_PICTURE_STORIES = [
  {
    id: "ps-1",
    num: 1,
    title: "Picture 1",
    image: "picture_stories/PS-1.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-2",
    num: 2,
    title: "Picture 2",
    image: "picture_stories/PS-2.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-3",
    num: 3,
    title: "Picture 3",
    image: "picture_stories/PS-3.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-4",
    num: 4,
    title: "Picture 4",
    image: "picture_stories/PS-4.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-5",
    num: 5,
    title: "Picture 5",
    image: "picture_stories/PS-5.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-6",
    num: 6,
    title: "Picture 6",
    image: "picture_stories/PS-6.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-7",
    num: 7,
    title: "Picture 7",
    image: "picture_stories/PS-7.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-8",
    num: 8,
    title: "Picture 8",
    image: "picture_stories/PS-8.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-9",
    num: 9,
    title: "Picture 9",
    image: "picture_stories/PS-9.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-10",
    num: 10,
    title: "Picture 10",
    image: "picture_stories/PS-10.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-11",
    num: 11,
    title: "Picture 11",
    image: "picture_stories/PS-11.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-12",
    num: 12,
    title: "Picture 12",
    image: "picture_stories/PS-12.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-13",
    num: 13,
    title: "Picture 13",
    image: "picture_stories/PS-13.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-14",
    num: 14,
    title: "Picture 14",
    image: "picture_stories/PS-14.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-15",
    num: 15,
    title: "Picture 15",
    image: "picture_stories/PS-15.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-16",
    num: 16,
    title: "Picture 16",
    image: "picture_stories/PS-16.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-17",
    num: 17,
    title: "Picture 17",
    image: "picture_stories/PS-17.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-18",
    num: 18,
    title: "Picture 18",
    image: "picture_stories/PS-18.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-19",
    num: 19,
    title: "Picture 19",
    image: "picture_stories/PS-19.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-20",
    num: 20,
    title: "Picture 20",
    image: "picture_stories/PS-20.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-21",
    num: 21,
    title: "Picture 21",
    image: "picture_stories/PS-21.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-22",
    num: 22,
    title: "Picture 22",
    image: "picture_stories/PS-22.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-23",
    num: 23,
    title: "Picture 23",
    image: "picture_stories/PS-23.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-24",
    num: 24,
    title: "Picture 24",
    image: "picture_stories/PS-24.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-25",
    num: 25,
    title: "Picture 25",
    image: "picture_stories/PS-25.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-26",
    num: 26,
    title: "Picture 26",
    image: "picture_stories/PS-26.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-27",
    num: 27,
    title: "Picture 27",
    image: "picture_stories/PS-27.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-28",
    num: 28,
    title: "Picture 28",
    image: "picture_stories/PS-28.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-29",
    num: 29,
    title: "Picture 29",
    image: "picture_stories/PS-29.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-30",
    num: 30,
    title: "Picture 30",
    image: "picture_stories/PS-30.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-31",
    num: 31,
    title: "Picture 31",
    image: "picture_stories/PS-31.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-32",
    num: 32,
    title: "Picture 32",
    image: "picture_stories/PS-32.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-33",
    num: 33,
    title: "Picture 33",
    image: "picture_stories/PS-33.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-34",
    num: 34,
    title: "Picture 34",
    image: "picture_stories/PS-34.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-35",
    num: 35,
    title: "Picture 35",
    image: "picture_stories/PS-35.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-36",
    num: 36,
    title: "Picture 36",
    image: "picture_stories/PS-36.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-37",
    num: 37,
    title: "Picture 37",
    image: "picture_stories/PS-37.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-38",
    num: 38,
    title: "Picture 38",
    image: "picture_stories/PS-38.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-39",
    num: 39,
    title: "Picture 39",
    image: "picture_stories/PS-39.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-40",
    num: 40,
    title: "Picture 40",
    image: "picture_stories/PS-40.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-41",
    num: 41,
    title: "Picture 41",
    image: "picture_stories/PS-41.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-42",
    num: 42,
    title: "Picture 42",
    image: "picture_stories/PS-42.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-43",
    num: 43,
    title: "Picture 43",
    image: "picture_stories/PS-43.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-44",
    num: 44,
    title: "Picture 44",
    image: "picture_stories/PS-44.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-45",
    num: 45,
    title: "Picture 45",
    image: "picture_stories/PS-45.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-46",
    num: 46,
    title: "Picture 46",
    image: "picture_stories/PS-46.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-47",
    num: 47,
    title: "Picture 47",
    image: "picture_stories/PS-47.webp",
    category: "Authentic ISSB Picture",
  },
  {
    id: "ps-48",
    num: 48,
    title: "Picture 48",
    image: "picture_stories/PS-48.webp",
    category: "Authentic ISSB Picture",
  },
];

// 12 Standard 4-Picture Sets + PS-24 Final Single Image Practice
const ISSB_PICTURE_SETS = {
  "set-1": {
    id: "set-1",
    name: "Set 1 (Pictures 1 – 4)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(0, 4); },
  },
  "set-2": {
    id: "set-2",
    name: "Set 2 (Pictures 5 – 8)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(4, 8); },
  },
  "set-3": {
    id: "set-3",
    name: "Set 3 (Pictures 9 – 12)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(8, 12); },
  },
  "set-4": {
    id: "set-4",
    name: "Set 4 (Pictures 13 – 16)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(12, 16); },
  },
  "set-5": {
    id: "set-5",
    name: "Set 5 (Pictures 17 – 20)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(16, 20); },
  },
  "set-6": {
    id: "set-6",
    name: "Set 6 (Pictures 21 – 24)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(20, 24); },
  },
  "set-7": {
    id: "set-7",
    name: "Set 7 (Pictures 25 – 28)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(24, 28); },
  },
  "set-8": {
    id: "set-8",
    name: "Set 8 (Pictures 29 – 32)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(28, 32); },
  },
  "set-9": {
    id: "set-9",
    name: "Set 9 (Pictures 33 – 36)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(32, 36); },
  },
  "set-10": {
    id: "set-10",
    name: "Set 10 (Pictures 37 – 40)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(36, 40); },
  },
  "set-11": {
    id: "set-11",
    name: "Set 11 (Pictures 41 – 44)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(40, 44); },
  },
  "set-12": {
    id: "set-12",
    name: "Set 12 (Pictures 45 – 48)",
    get count() { return this.items.length; },
    get items() { return ISSB_PICTURE_STORIES.slice(44, 48); },
  },
};

// ==========================================
// 3. POINTER STORY STARTERS
// ==========================================
const ISSB_POINTER_STORIES = [
  {
    id: "ptr-1",
    num: 1,
    starter: "As soon as he entered the room, he saw...",
    category: "Courage & Crisis Reaction",
  },
  {
    id: "ptr-2",
    num: 2,
    starter: "While walking in the dark street, suddenly...",
    category: "Presence of Mind & Alertness",
  },
  {
    id: "ptr-3",
    num: 3,
    starter: "On hearing the loud explosion, Ali ran towards...",
    category: "Bravery & Emergency Action",
  },
  {
    id: "ptr-4",
    num: 4,
    starter: "He opened the letter and found that...",
    category: "Emotional Stability & Decisiveness",
  },
  {
    id: "ptr-5",
    num: 5,
    starter: "During the flood, the bridge collapsed and...",
    category: "Disaster Relief & Resourcefulness",
  },
  {
    id: "ptr-6",
    num: 6,
    starter: "When he reached the railway station, the train had...",
    category: "Time Management & Initiative",
  },
  {
    id: "ptr-7",
    num: 7,
    starter: "He was on duty at the border post when suddenly...",
    category: "Military Vigilance & Alertness",
  },
  {
    id: "ptr-8",
    num: 8,
    starter: "The car brakes failed while coming down the hill and...",
    category: "Composure Under Pressure",
  },
  {
    id: "ptr-9",
    num: 9,
    starter:
      "In the middle of the night, someone knocked loudly at the door and...",
    category: "Caution & Bold Action",
  },
  {
    id: "ptr-10",
    num: 10,
    starter: "He saw a child drowning in the river and...",
    category: "Physical Bravery & Rescue",
  },
  {
    id: "ptr-11",
    num: 11,
    starter: "While driving back home, he saw a crowd gathered around...",
    category: "Civic Responsibility",
  },
  {
    id: "ptr-12",
    num: 12,
    starter: "The lights went out and a loud scream was heard from...",
    category: "Crisis Control & Composure",
  },
  {
    id: "ptr-13",
    num: 13,
    starter: "He was informed that his brother had met an accident and...",
    category: "Family Responsibility & Action",
  },
  {
    id: "ptr-14",
    num: 14,
    starter: "During the final match, the captain got injured and...",
    category: "Team Leadership & Sportsmanship",
  },
  {
    id: "ptr-15",
    num: 15,
    starter: "He noticed thick smoke rising from the building and...",
    category: "Fire Rescue & Quick Response",
  },
  {
    id: "ptr-16",
    num: 16,
    starter: "While climbing the steep mountain, his rope slipped and...",
    category: "Physical Stamina & Survival",
  },
  {
    id: "ptr-17",
    num: 17,
    starter: "The boat began to leak in deep water and...",
    category: "Water Safety & Team Coordination",
  },
  {
    id: "ptr-18",
    num: 18,
    starter: "He saw two suspicious men running away with a bag and...",
    category: "Duty & Law Abidance",
  },
  {
    id: "ptr-19",
    num: 19,
    starter: "His close friend was drowning in the sea and...",
    category: "Selfless Bravery & Rescue",
  },
  {
    id: "ptr-20",
    num: 20,
    starter: "He was caught in a severe thunderstorm in the forest and...",
    category: "Navigation & Outdoor Resilience",
  },
  {
    id: "ptr-21",
    num: 21,
    starter: "He caught his classmate attempting to cheat in the exam and...",
    category: "Moral Integrity & Guidance",
  },
  {
    id: "ptr-22",
    num: 22,
    starter: "The passenger bus engine caught fire on the highway and...",
    category: "Evacuation & Public Safety",
  },
  {
    id: "ptr-23",
    num: 23,
    starter: "He was appointed leader of the rescue team when...",
    category: "Organizational Leadership",
  },
  {
    id: "ptr-24",
    num: 24,
    starter:
      "His technical project model broke down on the eve of competition and...",
    category: "Resilience & Problem Solving",
  },
  {
    id: "ptr-25",
    num: 25,
    starter: "He found an unattended briefcase on the train seat and...",
    category: "Vigilance & Security Consciousness",
  },
  {
    id: "ptr-26",
    num: 26,
    starter:
      "The co-pilot noticed warning signals flashing on the console and...",
    category: "Aviation Protocol & Calmness",
  },
];

// 13 Standard Pointer Story Sets (2 Stories per Set)
const ISSB_POINTER_SETS = {
  "ptr-set-1": {
    id: "ptr-set-1",
    name: "Set 1 (Stories 1–2)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(0, 2); },
  },
  "ptr-set-2": {
    id: "ptr-set-2",
    name: "Set 2 (Stories 3–4)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(2, 4); },
  },
  "ptr-set-3": {
    id: "ptr-set-3",
    name: "Set 3 (Stories 5–6)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(4, 6); },
  },
  "ptr-set-4": {
    id: "ptr-set-4",
    name: "Set 4 (Stories 7–8)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(6, 8); },
  },
  "ptr-set-5": {
    id: "ptr-set-5",
    name: "Set 5 (Stories 9–10)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(8, 10); },
  },
  "ptr-set-6": {
    id: "ptr-set-6",
    name: "Set 6 (Stories 11–12)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(10, 12); },
  },
  "ptr-set-7": {
    id: "ptr-set-7",
    name: "Set 7 (Stories 13–14)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(12, 14); },
  },
  "ptr-set-8": {
    id: "ptr-set-8",
    name: "Set 8 (Stories 15–16)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(14, 16); },
  },
  "ptr-set-9": {
    id: "ptr-set-9",
    name: "Set 9 (Stories 17–18)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(16, 18); },
  },
  "ptr-set-10": {
    id: "ptr-set-10",
    name: "Set 10 (Stories 19–20)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(18, 20); },
  },
  "ptr-set-11": {
    id: "ptr-set-11",
    name: "Set 11 (Stories 21–22)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(20, 22); },
  },
  "ptr-set-12": {
    id: "ptr-set-12",
    name: "Set 12 (Stories 23–24)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(22, 24); },
  },
  "ptr-set-13": {
    id: "ptr-set-13",
    name: "Set 13 (Stories 25–26)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(24, 26); },
  },
  "ptr-set-14": {
    id: "ptr-set-14",
    name: "Set 14 (Stories 27–28)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(26, 28); },
  },
  "ptr-set-15": {
    id: "ptr-set-15",
    name: "Set 15 (Stories 29–30)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(28, 30); },
  },
  "ptr-set-16": {
    id: "ptr-set-16",
    name: "Set 16 (Stories 31–32)",
    get count() { return this.items.length; },
    get items() { return ISSB_POINTER_STORIES.slice(30, 32); },
  },
};

// ==========================================
// 4. NON-REPEATING RANDOM DECKS
// ==========================================
class NonRepeatingDeck {
  constructor(items) {
    this.masterItems = [...items];
    this.deck = [];
  }

  shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  draw(count = 3) {
    if (this.deck.length < count) {
      // Re-seed with fresh full shuffle
      this.deck = this.shuffle(this.masterItems);
    }
    return this.deck.splice(0, count);
  }

  reset() {
    this.deck = this.shuffle(this.masterItems);
  }
}

const pictureStoryDeck = new NonRepeatingDeck(ISSB_PICTURE_STORIES);
const pointerStoryDeck = new NonRepeatingDeck(ISSB_POINTER_STORIES);

