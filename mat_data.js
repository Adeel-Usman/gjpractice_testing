/**
 * ============================================================================
 * GJ Practice — Mechanical Aptitude Test (MAT) Authentic Dataset
 * ============================================================================
 * Contains authentic ISSB Mechanical Aptitude Test (MAT) questions, diagrams,
 * multiple choice options, answers, and scientific explanations.
 *
 * NOTE FOR CANDIDATES / ADMINS:
 * You can edit, modify, or add new questions directly in this file.
 * The sets below automatically shift and adjust if any question is removed or added.
 * ============================================================================
 */

const ISSB_MAT_QUESTIONS = [
  {
    id: 1,
    num: 1,
    title: "Wall Insulation & Heat Retention",
    prompt: "Select the wall that will keep the house warmer in winter. If both then select C.",
    image: "mat_images/MAT-1.webp",
    fallbackImage: "mat_images/MAT-1.jpg",
    originalFile: "MAT/Gemini_Generated_Image_1ydwo1ydwo1ydwo1.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "B",
    explanation: "Sawdust is a poor thermal conductor (thermal insulator) that traps tiny pockets of still air, preventing convection currents and heat loss much better than a hollow air cavity."
  },
  {
    id: 2,
    num: 2,
    title: "Rope Friction Around a Post (Capstan Effect)",
    prompt: "Select the horse that will be harder to hold. If both then select C.",
    image: "mat_images/MAT-2.webp",
    fallbackImage: "mat_images/MAT-2.jpg",
    originalFile: "MAT/Gemini_Generated_Image_34hqcr34hqcr34hq (1).jfif",
    options: ["A", "B", "C"],
    correctAnswer: "A",
    explanation: "Horse A has only 1 loop around the tree, producing much less frictional holding force than Horse B which has 2.5 loops. Therefore, Horse A is harder to hold."
  },
  {
    id: 3,
    num: 3,
    title: "Parallel Circuit Switch Configuration",
    prompt: "In this circuit, Select the number of switches need to be closed to light up one bulb.",
    image: "mat_images/MAT-3.webp",
    fallbackImage: "mat_images/MAT-3.jpg",
    originalFile: "MAT/Gemini_Generated_Image_6kus2t6kus2t6kus.jfif",
    options: ["1", "2", "4"],
    correctAnswer: "1",
    explanation: "Closing the first switch completes the top branch loop containing the battery and the first bulb, so only 1 switch is needed to light up one bulb."
  },
  {
    id: 4,
    num: 4,
    title: "Vehicle Stability & Roll Incline",
    prompt: "Select the car that is less likely to roll. If both then select C.",
    image: "mat_images/MAT-4.webp",
    fallbackImage: "mat_images/MAT-4.jpg",
    originalFile: "MAT/Gemini_Generated_Image_6z5x2j6z5x2j6z5x.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "B",
    explanation: "Car B is supported on a continuous ramp along both wheels and has a more gradual incline with greater support base, making it less likely to roll than Car A on an abrupt step."
  },
  {
    id: 5,
    num: 5,
    title: "Centrifugal Force & Inertia (Bicycle Wheel)",
    prompt: "Select the picture that is accurately showing how mud slings from the wheel of a bicycle. If both then select C.",
    image: "mat_images/MAT-5.webp",
    fallbackImage: "mat_images/MAT-5.jpg",
    originalFile: "MAT/Gemini_Generated_Image_758a37758a37758a.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "A",
    explanation: "Inertia causes mud particles to fly off tangentially in the instantaneous direction of rotational motion at the point of release (tangent A)."
  },
  {
    id: 6,
    num: 6,
    title: "Three-Point Stability on Uneven Ground",
    prompt: "Select that stool that will be steadiest on uneven ground. If all then select D.",
    image: "mat_images/MAT-6.webp",
    fallbackImage: "mat_images/MAT-6.jpg",
    originalFile: "MAT/Gemini_Generated_Image_87uj6q87uj6q87uj.jfif",
    options: ["A", "B", "C", "D"],
    correctAnswer: "C",
    explanation: "Any three points uniquely define a plane in 3D space, so a 3-legged stool (C) never wobbles regardless of how uneven or rough the ground is."
  },
  {
    id: 7,
    num: 7,
    title: "Ladder Base of Support & Center of Gravity",
    prompt: "Select the stair that can fall down easily? If both of these can fall with equal ease then select C as your answer.",
    image: "mat_images/MAT-7.webp",
    fallbackImage: "mat_images/MAT-7.jpg",
    originalFile: "MAT/Gemini_Generated_Image_ci9urlci9urlci9u.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "B",
    explanation: "Ladder B has a significantly narrower base of support, meaning a slight lateral force will shift its line of gravity outside the base, causing it to topple easily."
  },
  {
    id: 8,
    num: 8,
    title: "Surface Area & Heat Transfer (Rate of Cooling)",
    prompt: "Select the ice that will cool a drink more quickly. If both will then select C.",
    image: "mat_images/MAT-8.webp",
    fallbackImage: "mat_images/MAT-8.jpg",
    originalFile: "MAT/Gemini_Generated_Image_hy03mshy03mshy03.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "B",
    explanation: "Small and crushed pieces of ice (B) have a much higher combined surface area exposed to the drink per unit volume, accelerating thermal conduction and cooling the liquid much faster."
  },
  {
    id: 9,
    num: 9,
    title: "Tent Peg Angle of Resistance",
    prompt: "Select the tent peg that will give the best hold on the soft ground.",
    image: "mat_images/MAT-9.webp",
    fallbackImage: "mat_images/MAT-9.jpg",
    originalFile: "MAT/Gemini_Generated_Image_is9fwlis9fwlis9f.jfif",
    options: ["P", "Q", "R", "S", "T"],
    correctAnswer: "P",
    explanation: "Peg P is driven at approximately 90 degrees to the guy rope (angled backward away from the tent). The rope must pull the peg through maximum soil resistance rather than slipping it out."
  },
  {
    id: 10,
    num: 10,
    title: "Glass Drainage & Air Circulation",
    prompt: "Three glass are given which have been washed, rinsed and drained, then they are caused to dry on a linoleum work-top, Select the one that will dry first, A,B or C ?",
    image: "mat_images/MAT-10.webp",
    fallbackImage: "mat_images/MAT-10.jpg",
    originalFile: "MAT/Gemini_Generated_Image_kp1dswkp1dswkp1d.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "C",
    explanation: "Glass C has a tapered/conical shape with a narrower rim on the worktop, creating better air circulation and moisture evaporation than straight cylindrical glasses."
  },
  {
    id: 11,
    num: 11,
    title: "Thermal Conductivity of Utensil Handles",
    prompt: "Select the Frying Pan that will be easier to handle. Select C if both can be handled easily.",
    image: "mat_images/MAT-11.webp",
    fallbackImage: "mat_images/MAT-11.jpg",
    originalFile: "MAT/Gemini_Generated_Image_rzwb0wrzwb0wrzwb.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "A",
    explanation: "Pan A has a wooden handle. Wood is a thermal insulator, preventing heat from conducting from the pan to the cook's hand, making it much safer and easier to handle."
  },
  {
    id: 12,
    num: 12,
    title: "Projectile Motion & Horizontal Inertia",
    prompt: "Select the picture that accurately shows a bomb falling from a moving air plane. If both are not showing accurately then select C.",
    image: "mat_images/MAT-12.webp",
    fallbackImage: "mat_images/MAT-12.jpg",
    originalFile: "MAT/Gemini_Generated_Image_sy29xesy29xesy29.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "A",
    explanation: "Newton's first law of motion: an object released from a moving airplane maintains the horizontal forward velocity of the plane while accelerating downward due to gravity, tracing forward parabolic trajectory A."
  },
  {
    id: 13,
    num: 13,
    title: "Surface Area to Volume Ratio in Cooling",
    prompt: "Select the tank that will cool fastest.",
    image: "mat_images/MAT-13.webp",
    fallbackImage: "mat_images/MAT-13.jpg",
    originalFile: "MAT/Gemini_Generated_Image_udk0ehudk0ehudk0.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "B",
    explanation: "Tank B is the tallest and thinnest, providing the greatest external surface area per 1 litre of volume. Greater surface area maximizes convective and radiative heat loss to the air."
  },
  {
    id: 14,
    num: 14,
    title: "Leverage & Tension Force on Wall Fasteners",
    prompt: "Select the nail that is most likely to pull out of the wall.",
    image: "mat_images/MAT-14.webp",
    fallbackImage: "mat_images/MAT-14.jpg",
    originalFile: "MAT/Gemini_Generated_Image_z5hvhsz5hvhsz5hv.jfif",
    options: ["A", "B", "C"],
    correctAnswer: "C",
    explanation: "The suspended weight creates a clockwise torque around the bottom pivot point A. The top nail C experiences the greatest tensile (pulling) force outward from the wall."
  },
  {
    id: 15,
    num: 15,
    title: "Class 1 Lever & Mechanical Advantage",
    prompt: "Select the type of work done the man is doing in this picture.",
    image: "mat_images/MAT-15.webp",
    fallbackImage: "mat_images/MAT-15.jpg",
    originalFile: "MAT/Gemini_Generated_Image_zet18vzet18vzet1.jfif",
    options: ["Normal Task", "Mechanical Advantage", "Mechanical Disadvantage", "None of these"],
    correctAnswer: "Mechanical Advantage",
    explanation: "The fulcrum is placed close to the rock, giving the man a long effort arm relative to the short load arm. This multiplies the applied force (Mechanical Advantage > 1)."
  }
];

// Sets definition with dynamic getters (auto-shifts if any question is added/removed)
const ISSB_MAT_SETS = {
  "mat-set-1": {
    id: "mat-set-1",
    name: "MAT Set 1 (Questions 1 – 5)",
    get count() { return this.items.length; },
    get items() { return ISSB_MAT_QUESTIONS.slice(0, 5); }
  },
  "mat-set-2": {
    id: "mat-set-2",
    name: "MAT Set 2 (Questions 6 – 10)",
    get count() { return this.items.length; },
    get items() { return ISSB_MAT_QUESTIONS.slice(5, 10); }
  },
  "mat-set-3": {
    id: "mat-set-3",
    name: "MAT Set 3 (Questions 11 – 15)",
    get count() { return this.items.length; },
    get items() { return ISSB_MAT_QUESTIONS.slice(10, 15); }
  },
  "mat-set-all": {
    id: "mat-set-all",
    name: "Full Practice (All 15 Questions)",
    get count() { return this.items.length; },
    get items() { return ISSB_MAT_QUESTIONS.slice(0); }
  }
};
