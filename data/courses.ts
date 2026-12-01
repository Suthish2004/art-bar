export type CourseStatus = "Available" | "Coming Soon";
export type CourseCategory = "Foundation Level" | "Basic Level" | "Intermediate Level" | "Advanced Level" | "Drawing Basics" | "Portrait Drawing" | "Advanced Portraits" | "Shading & Realism" | "Creative Art";
export type CourseLevel = "Foundation" | "Basic" | "Beginner" | "Intermediate" | "Advanced";
export const courseLevels: CourseLevel[] = ["Foundation", "Basic", "Beginner", "Intermediate", "Advanced"];

export type CourseLesson = {
  id?: string;
  slug?: string;
  title: string;
  description?: string;
  duration: string;
  videoUrl?: string;
  content?: string;
};
export type CourseModule = { title: string; lessons: CourseLesson[] };

export type Course = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  thumbnailAlt: string;
  category: CourseCategory;
  level: CourseLevel;
  /** Leave empty when not yet decided; the UI hides empty durations. */
  duration: string;
  lessonCount: number;
  instructor: string;
  instructorBio: string;
  whatYouWillLearn: string[];
  requirements: string[];
  curriculum: CourseModule[];
  status: CourseStatus;
};

export const courseCategories: CourseCategory[] = ["Foundation Level", "Basic Level", "Intermediate Level", "Advanced Level", "Drawing Basics", "Portrait Drawing", "Advanced Portraits", "Shading & Realism", "Creative Art"];

/* ------------------------------------------------------------------------------------------
 * ART BAR syllabus: four levels (Foundation, Basic, Intermediate, Advanced), three stages each.
 * Topic, objective and outcome wording is taken from the ART BAR syllabus document.
 * Durations, instructors and lesson lengths are not specified in the syllabus, so they are left
 * empty (hidden in the UI) or use the generic "ART BAR Faculty" until real values are provided.
 * ---------------------------------------------------------------------------------------- */
const IMG = {
  tools: { src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=85", alt: "Paintbrush loaded with red and yellow paint" },
  colour: { src: "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1000&q=85", alt: "Close-up of a watercolour painting with soft washes of colour" },
  graphite: { src: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=85", alt: "Pencils, a craft knife and masking tape on a studio desk" },
  portrait: { src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85", alt: "Portrait subject in soft light for a drawing study" },
  portraitWarm: { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85", alt: "Portrait subject photographed in warm directional light" }
};

const FACULTY = "ART BAR Faculty";
const FACULTY_BIO = "Classes at this level are taught by the ART BAR teaching team, following the ART BAR academy syllabus.";

type SyllabusStage = {
  level: "Foundation" | "Basic" | "Intermediate" | "Advanced";
  stage: 1 | 2 | 3;
  name: string;
  summary: string;
  topics: string[];
  image: { src: string; alt: string };
  requirements: string[];
};

const levelInfo: Record<SyllabusStage["level"], { category: CourseCategory; objective: string; outcomes: string[] }> = {
  Foundation: {
    category: "Foundation Level",
    objective: "To introduce students to the fundamentals of drawing and colouring and develop their interest in art.",
    outcomes: ["Develop basic drawing skills", "Improve pencil control", "Recognise shapes", "Gain confidence in drawing and colouring independently"]
  },
  Basic: {
    category: "Basic Level",
    objective: "To strengthen drawing fundamentals and introduce students to shading, proportions, and depth.",
    outcomes: ["Improve drawing accuracy", "Understand basic shading", "Begin creating drawings with depth and proportion"]
  },
  Intermediate: {
    category: "Intermediate Level",
    objective: "To develop detailed drawing skills and introduce realistic drawing and painting techniques.",
    outcomes: ["Develop stronger drawing techniques", "Improve understanding of proportions and shading", "Gain practical knowledge of different painting methods"]
  },
  Advanced: {
    category: "Advanced Level",
    objective: "To refine students' drawing and painting abilities and develop advanced technical skills.",
    // The syllabus has no expected-outcome statement for this level yet; these restate its objective.
    outcomes: ["Refine drawing and painting abilities", "Develop advanced technical skills"]
  }
};

const syllabus: SyllabusStage[] = [
  {
    level: "Foundation", stage: 1, name: "Basic Drawing Skills", image: IMG.tools,
    summary: "Drawing materials, lines, basic shapes, pencil control and neat colouring.",
    topics: ["Introduction to drawing materials and their uses", "Practice of straight, curved, zigzag, and wavy lines", "Drawing basic shapes such as circles, squares, triangles, and rectangles", "Converting simple shapes into familiar objects", "Introduction to pencil control and neat colouring"],
    requirements: ["No previous drawing experience needed", "Pencils, an eraser, colours and drawing paper"]
  },
  {
    level: "Foundation", stage: 2, name: "Shapes and Object Drawing", image: IMG.colour,
    summary: "Fruits, flowers, trees, birds and animals, with outlines, details and colour basics.",
    topics: ["Drawing fruits, vegetables, flowers, and trees", "Drawing simple birds and animals", "Understanding the size, shape, and position of objects", "Introduction to outlines and simple details", "Colour recognition and basic colour combinations", "Improving colouring techniques"],
    requirements: ["Completion of Foundation 1 or equivalent skills", "Pencils, an eraser, colours and drawing paper"]
  },
  {
    level: "Foundation", stage: 3, name: "Creative Drawing", image: IMG.colour,
    summary: "Landscapes, houses and gardens, foreground and background, and complete drawings.",
    topics: ["Drawing simple landscapes and nature scenes", "Drawing houses, gardens, and everyday surroundings", "Introduction to foreground and background", "Combining different objects to create a complete drawing", "Using suitable colours for different objects", "Improving drawing neatness and presentation"],
    requirements: ["Completion of Foundation 2 or equivalent skills", "Pencils, an eraser, colours and drawing paper"]
  },
  {
    level: "Basic", stage: 1, name: "Object Drawing and Proportion", image: IMG.graphite,
    summary: "Accurate object drawing, proportion, observation and an introduction to still life.",
    topics: ["Drawing everyday objects with better accuracy", "Understanding shapes, sizes, and proportions", "Observational drawing of fruits, flowers, and household objects", "Drawing objects with more details", "Understanding outlines and object placement", "Introduction to simple still-life drawing"],
    requirements: ["Completion of the Foundation level or equivalent skills", "Pencils, an eraser and drawing paper"]
  },
  {
    level: "Basic", stage: 2, name: "Pencil Shading Techniques", image: IMG.graphite,
    summary: "Pencil grades, tones, hatching, blending, light and shadow on basic shapes.",
    topics: ["Introduction to pencil grades and pencil pressure", "Understanding light and dark tones", "Practising hatching and cross-hatching", "Introduction to blending techniques", "Understanding light sources, highlights, and shadows", "Shading basic shapes to create a three-dimensional appearance"],
    requirements: ["Completion of Basic 1 or equivalent skills", "Graphite pencils in several grades, an eraser and drawing paper"]
  },
  {
    level: "Basic", stage: 3, name: "Perspective and Colouring", image: IMG.colour,
    summary: "Depth, overlapping, one-point perspective, landscapes and balanced colouring.",
    topics: ["Introduction to foreground, middle ground, and background", "Understanding overlapping and depth", "Basic one-point perspective drawing", "Drawing roads, buildings, and simple rooms", "Improving landscape drawing techniques", "Understanding colour combinations and balanced colouring"],
    requirements: ["Completion of Basic 2 or equivalent skills", "Pencils, a ruler, an eraser, colours and drawing paper"]
  },
  {
    level: "Intermediate", stage: 1, name: "Detailed Drawing and Shading", image: IMG.graphite,
    summary: "Structural detail, advanced shading, reflected light and textures like wood, glass and metal.",
    topics: ["Observational drawing of objects and natural forms", "Understanding proportions and structural details", "Advanced pencil shading and tonal variations", "Creating highlights, shadows, and reflected light", "Drawing different textures such as wood, glass, metal, and fabric", "Improving depth, volume, and realistic appearance"],
    requirements: ["Completion of the Basic level or equivalent skills", "Graphite pencils in several grades, a blending tool and drawing paper"]
  },
  {
    level: "Intermediate", stage: 2, name: "Human Figures and Portrait Drawing", image: IMG.portrait,
    summary: "Body proportions, simple poses, facial features and an introduction to portraits.",
    topics: ["Understanding basic human body proportions", "Drawing human figures in simple poses", "Introduction to facial features and facial proportions", "Drawing eyes, noses, lips, ears, and hair", "Introduction to portrait drawing", "Improving observation and detailing techniques"],
    requirements: ["Completion of Intermediate 1 or equivalent skills", "Graphite pencils, an eraser and drawing paper"]
  },
  {
    level: "Intermediate", stage: 3, name: "Painting Fundamentals", image: IMG.colour,
    summary: "Watercolour and acrylic basics, colour theory, mixing, layering and composition.",
    topics: ["Introduction to watercolour techniques", "Introduction to acrylic painting", "Understanding primary, secondary, and complementary colours", "Colour mixing and tonal variations", "Painting flowers, landscapes, and still-life subjects", "Introduction to layering, blending, and texture", "Understanding colour balance and composition"],
    requirements: ["Completion of Intermediate 2 or equivalent skills", "Watercolour and acrylic paints, brushes and painting paper"]
  },
  {
    level: "Advanced", stage: 1, name: "Realistic Drawing", image: IMG.portraitWarm,
    summary: "Advanced observation, tonal control, texture, perspective and portrait techniques.",
    topics: ["Advanced observational drawing", "Accurate proportions and structural understanding", "Advanced shading, highlights, and tonal control", "Realistic object and still-life drawing", "Detailed texture rendering", "Advanced perspective and spatial depth", "Advanced portrait drawing techniques"],
    requirements: ["Completion of the Intermediate level or equivalent skills", "Graphite pencils in several grades, blending tools and quality drawing paper"]
  },
  {
    level: "Advanced", stage: 2, name: "Advanced Painting Techniques", image: IMG.colour,
    summary: "Advanced watercolour and acrylic, colour harmony, atmosphere, texture and style.",
    topics: ["Advanced watercolour methods", "Acrylic painting techniques and layering", "Advanced colour mixing and colour harmony", "Understanding light, shadow, and atmosphere in painting", "Creating depth and realistic textures", "Detailed landscape, nature, and still-life painting", "Exploring different painting styles and techniques"],
    requirements: ["Completion of Advanced 1 or equivalent skills", "Watercolour and acrylic paints, brushes and painting paper"]
  },
  {
    level: "Advanced", stage: 3, name: "Artistic Refinement", image: IMG.tools,
    summary: "Accuracy and consistency, refined portraits and landscapes, and combined techniques.",
    topics: ["Improving accuracy and consistency in drawing", "Refining portrait, object, and landscape drawing", "Combining shading, perspective, and texture techniques"],
    requirements: ["Completion of Advanced 2 or equivalent skills", "Drawing and painting materials used in earlier levels"]
  }
];

function slugifyTitle(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const syllabusCourses: Course[] = syllabus.map((item) => {
  const info = levelInfo[item.level];
  const title = `${item.level} ${item.stage} – ${item.name}`;
  const slug = slugifyTitle(`${item.level} ${item.stage} ${item.name}`);
  return {
    id: `course-${slug}`,
    slug,
    title,
    shortDescription: item.summary,
    description: `${item.level} Level, stage ${item.stage} of 3. ${info.objective.replace(/^To /, "This level aims to ")}`,
    thumbnail: item.image.src,
    thumbnailAlt: item.image.alt,
    category: info.category,
    level: item.level,
    duration: "",
    lessonCount: item.topics.length,
    instructor: FACULTY,
    instructorBio: FACULTY_BIO,
    whatYouWillLearn: info.outcomes,
    requirements: item.requirements,
    curriculum: [{ title: item.name, lessons: item.topics.map((topic) => ({ title: topic, duration: "" })) }],
    status: "Available"
  };
});

export const courses: Course[] = [
  ...syllabusCourses,
  {
    id: "course-drawing-foundations",
    slug: "drawing-foundations",
    title: "Drawing Foundations",
    shortDescription: "Build a calm, confident drawing practice from line, shape and proportion.",
    description: "A considered beginning for anyone who wants to draw with more intention. We start with the marks your hand already knows, then build a visual vocabulary for seeing shape, proportion and space.",
    thumbnail: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=85",
    thumbnailAlt: "Pencils and drawing tools arranged on a warm studio desk",
    category: "Drawing Basics",
    level: "Beginner",
    duration: "4 weeks",
    lessonCount: 12,
    instructor: "Mira Sen",
    instructorBio: "Mira is an artist and educator who believes good drawing begins with patient looking. Her studio practice moves between portraiture, still life and teaching.",
    whatYouWillLearn: ["See and simplify complex subjects into clear shapes", "Use line weight to describe form and attention", "Measure proportion without losing your own hand", "Build a repeatable warm-up and observation practice"],
    requirements: ["HB, 2B and 6B pencils", "A sketchbook or smooth drawing paper", "An eraser and a quiet place to observe"],
    curriculum: [
      { title: "The language of marks", lessons: [{ title: "Lines with intention", duration: "18 min" }, { title: "Shape as a starting point", duration: "24 min" }, { title: "A daily observation practice", duration: "16 min" }] },
      { title: "Seeing proportion", lessons: [{ title: "Measuring with your pencil", duration: "22 min" }, { title: "Negative space", duration: "20 min" }, { title: "A complete study", duration: "28 min" }] }
    ],
    status: "Available"
  },
  {
    id: "course-portrait-drawing",
    slug: "portrait-drawing",
    title: "Portrait Drawing",
    shortDescription: "Find the person inside the proportions and draw a face that feels present.",
    description: "A portrait course for learning to look beyond the formula. You will work from reference photographs to understand the structure of a face, the character of expression and the quiet decisions that make a drawing feel like someone.",
    thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85",
    thumbnailAlt: "Portrait subject in soft light for a drawing study",
    category: "Portrait Drawing",
    level: "Intermediate",
    duration: "6 weeks",
    lessonCount: 18,
    instructor: "Mira Sen",
    instructorBio: "Mira has spent the last decade drawing people from life and photographs. She teaches portraiture as a practice of attention, not a hunt for perfect features.",
    whatYouWillLearn: ["Map the planes and proportions of a face", "Use landmarks to keep a likeness grounded", "Draw eyes, noses and mouths as connected forms", "Develop expression through light and edge"],
    requirements: ["Basic drawing experience", "Graphite pencils from HB to 8B", "A portrait reference photograph with clear light"],
    curriculum: [
      { title: "Understanding the head", lessons: [{ title: "The head as a volume", duration: "25 min" }, { title: "Proportions that flex", duration: "27 min" }, { title: "Finding the centre line", duration: "19 min" }] },
      { title: "Features and expression", lessons: [{ title: "Eyes that belong to a face", duration: "31 min" }, { title: "Nose, mouth and character", duration: "29 min" }, { title: "A full graphite portrait", duration: "42 min" }] }
    ],
    status: "Available"
  },
  {
    id: "course-light-shadow",
    slug: "light-and-shadow",
    title: "Light & Shadow",
    shortDescription: "Create depth, atmosphere and a sense of light with confident tonal drawing.",
    description: "Learn to organise the lights and darks that make a drawing breathe. This studio-led series looks closely at value, edges and the relationship between a subject and the space around it.",
    thumbnail: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=85",
    thumbnailAlt: "Graphite pencil resting on textured drawing paper",
    category: "Shading & Realism",
    level: "Intermediate",
    duration: "5 weeks",
    lessonCount: 15,
    instructor: "Arjun Rao",
    instructorBio: "Arjun is known for spare, atmospheric graphite studies. His teaching focuses on simplifying tonal decisions so realism never becomes mechanical.",
    whatYouWillLearn: ["Build a value scale you can actually use", "Separate form shadow from cast shadow", "Control soft and hard edges", "Create depth without overworking the paper"],
    requirements: ["Graphite pencils and a blending stump", "White and toned drawing paper", "A desk lamp or single directional light"],
    curriculum: [
      { title: "The architecture of value", lessons: [{ title: "Making a value scale", duration: "17 min" }, { title: "Light direction", duration: "23 min" }, { title: "The five-value study", duration: "26 min" }] },
      { title: "Edges and atmosphere", lessons: [{ title: "Hard, soft and lost edges", duration: "24 min" }, { title: "Cast shadows", duration: "21 min" }, { title: "A tonal still life", duration: "35 min" }] }
    ],
    status: "Available"
  },
  {
    id: "course-advanced-portraiture",
    slug: "advanced-portraiture",
    title: "Advanced Portraiture",
    shortDescription: "Push likeness, gesture and material further in a complete portrait commission study.",
    description: "For artists ready to make more deliberate choices. We work through composition, reference editing and layered mark-making to develop portraits with presence and a point of view.",
    thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85",
    thumbnailAlt: "Portrait subject photographed in warm directional light",
    category: "Advanced Portraits",
    level: "Advanced",
    duration: "8 weeks",
    lessonCount: 20,
    instructor: "Arjun Rao",
    instructorBio: "Arjun works across graphite, charcoal and ink. His studio practice is rooted in editing: knowing what to hold, what to soften and what to leave open.",
    whatYouWillLearn: ["Edit a reference photograph for a stronger composition", "Balance likeness with gesture and atmosphere", "Layer graphite and charcoal without flattening the image", "Develop a finished portrait from thumbnail to final"],
    requirements: ["Confident portrait drawing experience", "Graphite, charcoal and archival paper", "A small collection of personal reference photographs"],
    curriculum: [
      { title: "From reference to composition", lessons: [{ title: "Choosing the right image", duration: "26 min" }, { title: "Thumbnail decisions", duration: "30 min" }, { title: "Building the drawing", duration: "34 min" }] },
      { title: "Finishing with intention", lessons: [{ title: "Layering material", duration: "32 min" }, { title: "Editing the final marks", duration: "27 min" }, { title: "Presenting the finished work", duration: "18 min" }] }
    ],
    status: "Coming Soon"
  },
  {
    id: "course-colour-storytelling",
    slug: "colour-storytelling",
    title: "Colour Storytelling",
    shortDescription: "Use colour, rhythm and memory to make drawings that feel unmistakably yours.",
    description: "A playful studio series about finding a personal colour language. Through small studies and layered experiments, you will learn to use colour as mood, structure and memory rather than decoration.",
    thumbnail: "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1000&q=85",
    thumbnailAlt: "Colour studies pinned together in an artist studio",
    category: "Creative Art",
    level: "Beginner",
    duration: "4 weeks",
    lessonCount: 10,
    instructor: "Leela Thomas",
    instructorBio: "Leela is an illustrator and colour researcher who collects palettes from ordinary places: old walls, fruit stalls and evening light.",
    whatYouWillLearn: ["Build palettes from observation and memory", "Layer colour pencil with a light touch", "Use contrast to guide the eye", "Make a finished study from a personal story"],
    requirements: ["A small colour pencil set", "Mixed-media paper", "One object, photograph or memory to explore"],
    curriculum: [
      { title: "Finding a colour language", lessons: [{ title: "Collecting palettes", duration: "19 min" }, { title: "Warm and cool relationships", duration: "23 min" }, { title: "Colour through layering", duration: "25 min" }] },
      { title: "A personal study", lessons: [{ title: "From memory to image", duration: "28 min" }, { title: "Finishing and reflection", duration: "22 min" }] }
    ],
    status: "Coming Soon"
  }
];

export function getCourse(slug: string) {
  return courses.find((course) => course.slug === slug);
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function getCourseLessons(course: Course) {
  return course.curriculum.flatMap((module, moduleIndex) => module.lessons.map((lesson, lessonIndex) => ({
    ...lesson,
    id: lesson.id ?? `${course.id}-module-${moduleIndex + 1}-lesson-${lessonIndex + 1}`,
    slug: lesson.slug ?? slugify(lesson.title),
    description: lesson.description ?? `A focused ${lesson.title.toLowerCase()} study from ${module.title.toLowerCase()}.`,
    content: lesson.content ?? `In this lesson, we slow down and practise ${lesson.title.toLowerCase()}. Keep your marks light, observe before correcting, and give the page room to breathe.`,
    moduleTitle: module.title,
    moduleIndex,
    lessonIndex
  })));
}

export function getCourseLesson(course: Course, lessonSlug: string) {
  return getCourseLessons(course).find((lesson) => lesson.slug === lessonSlug);
}
