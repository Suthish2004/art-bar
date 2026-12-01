import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.log('Seed skipped: set NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running this script.');
  process.exit(0);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const { portraits } = await import('../data/portraits.ts');
const { courses } = await import('../data/courses.ts');

async function upsertPortraits() {
  const rows = portraits.map((portrait) => ({
    slug: portrait.slug,
    title: portrait.title,
    category: portrait.category,
    medium: portrait.medium,
    base_price: Number(portrait.basePrice),
    summary: portrait.summary,
    description: portrait.description,
    story: portrait.story,
    story_quote: portrait.storyQuote,
    image: portrait.image,
    image_alt: portrait.imageAlt,
    gallery: portrait.gallery,
    lead_days_min: portrait.leadDays.min,
    lead_days_max: portrait.leadDays.max,
    featured: Boolean(portrait.featured),
    published: true,
    reviews: portrait.reviews,
    updated_at: new Date().toISOString()
  }));

  for (const row of rows) {
    const { error } = await supabase.from('portraits').upsert(row, { onConflict: 'slug' });
    if (error) {
      console.error('Failed to upsert portrait:', row.slug, error.message);
      process.exitCode = 1;
    }
  }
}

async function upsertCourses() {
  const courseRows = courses.map((course) => ({
    slug: course.slug,
    title: course.title,
    short_description: course.shortDescription,
    description: course.description,
    thumbnail: course.thumbnail,
    thumbnail_alt: course.thumbnailAlt,
    category: course.category,
    level: course.level,
    duration: course.duration,
    instructor: course.instructor,
    instructor_bio: course.instructorBio,
    what_you_will_learn: course.whatYouWillLearn,
    requirements: course.requirements,
    status: course.status,
    published: course.status !== 'Coming Soon',
    updated_at: new Date().toISOString()
  }));

  for (const row of courseRows) {
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .upsert(row, { onConflict: 'slug' })
      .select()
      .single();

    if (courseError) {
      console.error('Failed to upsert course:', row.slug, courseError.message);
      process.exitCode = 1;
      continue;
    }

    const sourceCourse = courses.find((item) => item.slug === row.slug);
    if (!sourceCourse) continue;

    const { data: existingModules } = await supabase
      .from('course_modules')
      .select('id, title')
      .eq('course_id', course.id);

    const moduleTitleMap = new Map((existingModules ?? []).map((module) => [module.title, module.id]));

    for (let index = 0; index < sourceCourse.curriculum.length; index += 1) {
      const module = sourceCourse.curriculum[index];
      const { data: savedModule, error: moduleError } = await supabase
        .from('course_modules')
        .upsert({
          id: moduleTitleMap.get(module.title),
          course_id: course.id,
          title: module.title,
          order_index: index,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' })
        .select()
        .single();

      if (moduleError) {
        console.error('Failed to upsert course module:', module.title, moduleError.message);
        process.exitCode = 1;
        continue;
      }

      for (let lessonIndex = 0; lessonIndex < module.lessons.length; lessonIndex += 1) {
        const lesson = module.lessons[lessonIndex];
        const payload = {
          module_id: savedModule.id,
          slug: lesson.slug ?? lesson.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          title: lesson.title,
          description: lesson.description ?? '',
          duration: lesson.duration,
          video_url: lesson.videoUrl ?? null,
          content: lesson.content ?? '',
          published: true,
          order_index: lessonIndex,
          updated_at: new Date().toISOString()
        };

        const { error: lessonError } = await supabase
          .from('course_lessons')
          .upsert(payload, { onConflict: 'module_id,slug' });

        if (lessonError) {
          console.error('Failed to upsert lesson:', lesson.title, lessonError.message);
          process.exitCode = 1;
        }
      }
    }
  }
}

try {
  await upsertPortraits();
  await upsertCourses();
  console.log('Production seed complete. Existing slugs and local data were preserved with upserts.');
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown seed error';
  console.error('Seed failed:', message);
  process.exit(1);
}
