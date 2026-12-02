<template>
  <main class="bg-cream text-forest">
    <!-- ── Cover ────────────────────────────────────────────── -->
    <section class="relative overflow-hidden bg-forest py-20 text-cream lg:py-28">
      <div class="absolute inset-0 opacity-30">
        <BrandPattern variant="words" :fg="COLORS.sage" :bg="COLORS.forest" :seed="3" :width="1600" :height="900"/>
      </div>
      <div class="container relative flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div class="flex flex-col gap-6">
          <div class="flex items-center gap-4">
            <BrandMark class="h-12 text-cream"/>
            <span class="text-label">Social playbook · v1</span>
          </div>
          <h1 class="text-display">Post it. Full stop.</h1>
        </div>
        <nav class="flex flex-wrap gap-3 lg:w-2/5 lg:justify-end" aria-label="On this page">
          <a v-for="item in toc" :key="item.id" :href="`#${item.id}`" class="rounded-full border-2 border-cream px-4 py-2 text-label text-cream no-underline hover:bg-cream hover:text-forest">{{ item.label }}</a>
        </nav>
      </div>
    </section>

    <!-- ── 01 Channels ──────────────────────────────────────── -->
    <BrandSection id="channels" number="01" eyebrow="Channels" title="Two apps. Two jobs." tone="cream"
      intro="Instagram shows what Jùgo looks like. Threads shows who is behind it. Same handle, different energy.">
      <div class="grid gap-6 lg:grid-cols-2">
        <article v-for="(c, i) in CHANNELS" :key="c.key" class="flex flex-col gap-6 rounded-3xl p-6 sm:p-10"
                 :class="i === 0 ? 'bg-forest text-cream' : 'border-2 border-forest'">
          <div class="flex items-start justify-between gap-4">
            <div class="flex flex-col gap-2">
              <span class="text-label">{{ c.name }} · {{ c.handle }}</span>
              <h3 class="text-heading-3 uppercase">{{ c.role }}</h3>
            </div>
            <BrandDrops :size="40" class="shrink-0"/>
          </div>
          <p class="text-large">{{ c.line }}</p>
          <ul class="m-0 flex list-none flex-col p-0">
            <li v-for="f in c.formats" :key="f.name" class="grid gap-1 border-t-2 border-current py-4 sm:grid-cols-3 sm:gap-4">
              <span class="font-display uppercase">{{ f.name }}</span>
              <span class="text-medium sm:col-span-2">{{ f.note }}</span>
            </li>
          </ul>
        </article>
      </div>
    </BrandSection>

    <!-- ── 02 The feed ──────────────────────────────────────── -->
    <BrandSection id="feed" number="02" eyebrow="Instagram feed" title="The 9-post cycle." tone="sand"
      intro="Post these nine in order, then start again. Every row of the grid lands as one green, one cream and one photo or pattern, so the profile always reads as a checkerboard.">
      <div class="grid gap-12 lg:grid-cols-12">
        <!-- Profile mock -->
        <div class="lg:col-span-6 xl:col-span-5">
          <div class="mx-auto flex w-full flex-col gap-5 rounded-3xl bg-cream p-4 sm:w-4/5 sm:p-6 lg:w-full">
            <div class="flex items-center gap-4">
              <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-forest">
                <BrandMark class="h-8 text-cream"/>
              </div>
              <div class="flex flex-col">
                <span class="font-display">jugo.my</span>
                <span class="text-small">Pressed oranges. Three friends, one juicer. [Putrajaya] · Sat 8am</span>
              </div>
            </div>
            <div class="flex gap-3">
              <div v-for="(h, i) in HIGHLIGHTS" :key="h.key" class="flex w-14 shrink-0 flex-col items-center gap-1">
                <div class="w-12 rounded-full ring-2 ring-forest/30 ring-offset-2 ring-offset-cream">
                  <SocialHighlight :icon="h.icon" :tone="i % 2 ? 'sand' : 'forest'"/>
                </div>
                <span class="text-small">{{ h.name }}</span>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-0.5">
              <div v-for="cell in profileGrid" :key="cell.key" class="relative flex aspect-4/5 items-center overflow-hidden">
                <img v-if="cell.kind === 'photo'" src="/media/products/web/kulture-club.jpg" alt="" class="h-full w-full object-cover" loading="lazy">
                <SocialPost v-else-if="cell.kind === 'post'" :variant="cell.v" :copy="cell.copy"/>
                <SocialPoster v-else :variant="cell.v"/>
                <span v-if="cell.pinned" class="absolute right-1 top-1 rounded-full bg-cream px-1.5 py-0.5 text-small font-semibold">pin</span>
                <span v-else class="absolute bottom-1 left-1 rounded-full bg-cream px-1.5 py-0.5 text-small font-semibold">{{ cell.n }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Cycle list -->
        <div class="flex flex-col gap-8 lg:col-span-6 xl:col-span-7">
          <ol class="m-0 flex list-none flex-col p-0">
            <li v-for="c in CYCLE" :key="c.n" class="grid grid-cols-12 items-baseline gap-3 border-t-2 border-forest py-4">
              <span class="col-span-2 font-display sm:col-span-1">{{ String(c.n).padStart(2, '0') }}</span>
              <div class="col-span-10 flex flex-col gap-1 sm:col-span-8">
                <span class="font-display uppercase">{{ c.what }}</span>
                <span class="text-medium">{{ c.why }}</span>
              </div>
              <span class="col-span-12 text-label sm:col-span-3 sm:text-right">{{ c.template === 'photo' ? 'Photo only' : c.template }}</span>
            </li>
          </ol>
          <div class="flex flex-col gap-4 rounded-3xl bg-forest p-6 text-cream sm:p-8">
            <span class="text-label">Pin these 3</span>
            <ul class="m-0 flex list-none flex-col gap-3 p-0">
              <li v-for="p in PINNED" :key="p.what" class="flex flex-col gap-1 border-t border-cream/30 pt-3 sm:flex-row sm:justify-between">
                <span class="font-display uppercase">{{ p.what }}</span>
                <span class="text-medium sm:text-right">{{ p.why }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </BrandSection>

    <!-- ── 03 Rhythm ────────────────────────────────────────── -->
    <BrandSection id="rhythm" number="03" eyebrow="Rhythm" title="A normal week." tone="cream"
      intro="Three feed posts, one or two reels, stories every day you trade. Threads fills the gaps with words.">
      <div class="overflow-x-auto rounded-3xl border-2 border-forest">
        <table class="w-full min-w-xl border-collapse text-left">
          <thead>
            <tr class="text-label">
              <th class="border-b-2 border-forest p-4 font-semibold">Day</th>
              <th class="border-b-2 border-forest p-4 font-semibold">Instagram</th>
              <th class="border-b-2 border-forest p-4 font-semibold">Threads</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in WEEK" :key="d.day" class="text-medium" :class="d.day === 'Sat' ? 'bg-forest text-cream' : ''">
              <td class="border-b border-forest/20 p-4 font-display uppercase">{{ d.day }}</td>
              <td class="border-b border-forest/20 p-4">{{ d.ig }}</td>
              <td class="border-b border-forest/20 p-4">{{ d.threads }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-12 grid gap-6 lg:grid-cols-2">
        <div class="flex flex-col gap-5 rounded-3xl bg-sand p-6 sm:p-8">
          <span class="text-label">Caption formula</span>
          <ol class="m-0 flex list-none flex-col gap-3 p-0">
            <li v-for="(line, i) in CAPTION.formula" :key="line" class="flex gap-4 text-large">
              <span class="font-display">{{ i + 1 }}</span>{{ line }}
            </li>
          </ol>
          <pre class="m-0 whitespace-pre-wrap rounded-2xl bg-cream p-5 font-body text-medium">{{ CAPTION.example }}</pre>
          <ul class="m-0 flex list-none flex-col gap-2 p-0">
            <li v-for="r in CAPTION.rules" :key="r" class="flex items-start gap-3 text-medium">
              <BrandDrops :size="18" class="mt-1 shrink-0"/>{{ r }}
            </li>
          </ul>
        </div>
        <div class="flex flex-col gap-5">
          <span class="text-label">Threads, sounding like us</span>
          <div v-for="post in THREADS_EXAMPLES" :key="post" class="flex gap-4 rounded-3xl border-2 border-forest p-5">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest">
              <BrandMark class="h-5 text-cream"/>
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-small font-bold">jugo.my</span>
              <p class="m-0 whitespace-pre-line text-medium">{{ post }}</p>
            </div>
          </div>
          <p class="text-small">Lowercase, unpolished, no templates. Threads is the one place the voice relaxes.</p>
        </div>
      </div>
    </BrandSection>

    <!-- ── 04 Templates ─────────────────────────────────────── -->
    <BrandSection id="templates" number="04" eyebrow="Templates" title="Ready-made frames." tone="forest"
      intro="Five of each, plus S06 for event weeks and a light & photo set (S07–S10) for when the grid gets too green. Every template has a code, so a brief is one line: “S03 for Saturday, TAPAK.” Copy in [brackets] is yours to swap.">
      <div class="flex flex-col gap-16">
        <div v-for="group in templateGroups" :key="group.key" class="flex flex-col gap-6">
          <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 class="text-heading-4 uppercase">{{ group.title }}</h3>
            <span class="text-label">{{ group.size }}</span>
          </div>
          <div class="grid grid-cols-2 gap-4 md:grid-cols-3" :class="gridCols[TEMPLATES[group.key].length] || 'xl:grid-cols-5'">
            <figure v-for="(tpl, i) in TEMPLATES[group.key]" :key="tpl.code" class="m-0 flex flex-col gap-3">
              <div class="overflow-hidden rounded-xl ring-1 ring-cream/20">
                <component :is="group.component" :variant="tpl.variant ?? i + 1" :photo="tpl.photo" :events="group.key === 'stories' ? EVENTS : undefined"/>
              </div>
              <figcaption class="flex flex-col gap-1">
                <span class="flex items-baseline gap-2"><span class="rounded-full bg-cream px-2 py-0.5 text-label text-forest">{{ tpl.code }}</span><span class="font-display uppercase">{{ tpl.name }}</span></span>
                <span class="text-small">{{ tpl.use }}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </BrandSection>

    <!-- ── 05 Events ────────────────────────────────────────── -->
    <BrandSection id="events" number="05" eyebrow="Events" title="Small goes to stories. Big gets a post." tone="sand"
      intro="Car boots and markets come and go every week, so they live in stories and the “Where” highlight. Your own or long-awaited events earn a spot on the grid.">
      <div class="grid gap-6 lg:grid-cols-2">
        <article v-for="(tier, i) in EVENT_TIERS" :key="tier.tier" class="flex flex-col gap-5 rounded-3xl p-6 sm:p-8"
                 :class="i === 0 ? 'bg-cream' : 'bg-forest text-cream'">
          <div class="flex flex-col gap-2">
            <span class="text-label">{{ tier.tier }} events</span>
            <h3 class="text-heading-5 uppercase">{{ tier.where }}</h3>
            <p class="text-medium">{{ tier.examples }}</p>
          </div>
          <ol class="m-0 flex list-none flex-col p-0">
            <li v-for="(step, k) in tier.steps" :key="step" class="flex gap-4 border-t-2 border-current py-3 text-medium">
              <span class="font-display">{{ k + 1 }}</span>{{ step }}
            </li>
          </ol>
          <span class="text-small">{{ tier.clean }}</span>
        </article>
      </div>

      <div class="mt-16 flex flex-col gap-6">
        <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 class="text-heading-4 uppercase">This week · 4–6 Dec</h3>
          <span class="text-label">Stories · 1080 × 1920</span>
        </div>
        <div class="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          <figure v-for="story in weekStories" :key="story.key" class="m-0 flex flex-col gap-3">
            <div class="overflow-hidden rounded-xl ring-1 ring-forest/20">
              <SocialStory :variant="story.v" :copy="story.copy" :tone="story.tone" :events="EVENTS"/>
            </div>
            <figcaption class="flex flex-col gap-1">
              <span class="flex items-baseline gap-2"><span class="rounded-full bg-forest px-2 py-0.5 text-label text-cream">{{ story.code }}</span><span class="font-display uppercase">{{ story.title }}</span></span>
              <span class="text-small">Post: {{ story.when }}</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <div class="mt-16 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div class="flex flex-col gap-3 lg:col-span-5">
          <span class="text-label">Story highlights</span>
          <h3 class="text-heading-4 uppercase">Four circles. Always these.</h3>
          <p class="text-medium">Menu, Where, Events, Crew. Every event story goes into “Where” and leaves once the event is over. Covers use the brand icon set: one colour, round strokes, no fills.</p>
        </div>
        <div class="grid grid-cols-4 gap-4 lg:col-span-7">
          <div v-for="(h, i) in HIGHLIGHTS" :key="h.key" class="flex flex-col items-center gap-2">
            <div class="w-full rounded-full ring-2 ring-forest ring-offset-4 ring-offset-sand">
              <SocialHighlight :icon="h.icon" :tone="i % 2 ? 'cream' : 'forest'"/>
            </div>
            <span class="text-small font-semibold">{{ h.name }}</span>
            <span class="flex gap-2 text-small">
              <a :href="`/media/highlights/png/${h.key}-cover-${i % 2 ? 'cream' : 'forest'}.png`" download>PNG</a>
              <a :href="`/media/highlights/${h.key}-icon.svg`" download>SVG</a>
            </span>
          </div>
        </div>
      </div>
      <p class="mt-6 text-small">All covers (forest, cream, sand, pulp) and bare icons: <code>public/media/highlights/</code>. Upload the PNGs; Instagram doesn’t take SVG.</p>
    </BrandSection>

    <!-- ── 06 Shoot list ────────────────────────────────────── -->
    <BrandSection id="shoot" number="06" eyebrow="Shoot list" title="Copy the light, not the photo." tone="cream"
      intro="Reference photos for our own shoots. Each one shows a look to recreate with our cups, stall and people, then swap into the template it’s marked for.">
      <ul class="m-0 mb-14 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5">
        <li v-for="(rule, i) in SHOOT_RULES" :key="rule" class="flex flex-col gap-2 rounded-3xl bg-sand p-5">
          <span class="text-label">Rule 0{{ i + 1 }}</span>
          <span class="text-medium">{{ rule }}</span>
        </li>
      </ul>
      <div class="flex flex-col gap-16">
        <div v-for="group in SHOOT_LIST" :key="group.key" class="flex flex-col gap-6">
          <div class="flex flex-col gap-1 border-t-2 border-forest pt-4 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 class="text-heading-4 uppercase">{{ group.title }}</h3>
            <span class="text-medium sm:w-2/5 sm:text-right">{{ group.why }}</span>
          </div>
          <div class="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            <figure v-for="shot in group.shots" :key="shot.file" class="m-0 flex flex-col gap-3">
              <div class="relative aspect-4/5 overflow-hidden rounded-2xl bg-sand">
                <img :src="`/media/moodboard/${shot.file}`" :alt="shot.name" class="h-full w-full object-cover" loading="lazy">
                <span class="absolute left-3 top-3 rounded-full bg-cream px-2 py-0.5 text-label">{{ shot.use }}</span>
              </div>
              <figcaption class="flex flex-col gap-1">
                <span class="font-display uppercase">{{ shot.name }}</span>
                <span class="text-small">{{ shot.how }}</span>
                <a :href="shot.page" target="_blank" rel="noopener" class="text-small opacity-70">Photo: {{ shot.by }} / Unsplash</a>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </BrandSection>

    <!-- ── 07 What works now ────────────────────────────────── -->
    <BrandSection id="rules" number="07" eyebrow="What works now" title="Less polish. More people." tone="cream"
      intro="What gets a small food brand found on Instagram right now, and how Jùgo plays it.">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="(r, i) in RULES" :key="r.t" class="flex flex-col gap-3 rounded-3xl p-6"
             :class="i % 4 === 0 ? 'bg-forest text-cream' : 'bg-sand'">
          <span class="text-label">0{{ i + 1 }}</span>
          <span class="text-heading-6 uppercase">{{ r.t }}</span>
          <span class="text-medium">{{ r.d }}</span>
        </div>
      </div>
    </BrandSection>

    <footer class="bg-forest py-12 text-cream">
      <div class="container flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <BrandLogo class="h-10 self-start text-cream"/>
        <div class="flex flex-wrap gap-3">
          <NuxtLink to="/branding" class="rounded-full bg-cream px-5 py-3 text-label text-forest no-underline">← Brand book</NuxtLink>
          <span class="rounded-full border-2 border-cream px-5 py-3 text-label">Source: app/utils/social.js</span>
        </div>
      </div>
    </footer>
  </main>
</template>

<script setup>
import {SocialPost, SocialStory, SocialPoster} from '#components';
import {COLORS} from '~/utils/brand.js';
import {CHANNELS, CYCLE, PINNED, WEEK, THREADS_EXAMPLES, CAPTION, TEMPLATES, EVENT_TIERS, EVENTS, HIGHLIGHTS, SHOOT_LIST, SHOOT_RULES} from '~/utils/social.js';

definePageMeta({layout: false});

useHead({
  title: 'Jùgo · Social playbook',
  meta: [{name: 'robots', content: 'noindex'}],
});

const toc = [
  {id: 'channels', label: 'Channels'},
  {id: 'feed', label: 'Feed'},
  {id: 'rhythm', label: 'Rhythm'},
  {id: 'templates', label: 'Templates'},
  {id: 'events', label: 'Events'},
  {id: 'shoot', label: 'Shoot list'},
  {id: 'rules', label: 'What works'},
];

// This week's event stories, built from EVENTS: one weekly round-up, then a
// countdown (day before) and a find-us (on the day) per event.
const weekStories = [
  {key: 'week', v: 6, code: 'S06', title: 'This week', when: 'Wed 2 Dec, then pin to “Where”', copy: {}},
  ...EVENTS.flatMap((ev) => [
    {key: `${ev.key}-cd`, v: 3, code: 'S03', title: `${ev.short} · countdown`, when: ev.countdownOn,
      copy: {label: `${ev.short} · ${ev.day} ${ev.date}`, headline: ev.countdown, sub: `${ev.place} · ${ev.time}`}},
    {key: `${ev.key}-day`, v: 1, code: 'S01', title: `${ev.short} · on the day`, when: ev.todayOn, tone: ev.tone,
      copy: {label: `${ev.day} ${ev.date}`, headline: ev.today, sub: `${ev.name} · ${ev.time}`}},
  ]),
];

// The profile after one full cycle: pinned row, then newest (9) first.
const profileGrid = [
  {key: 'pin-1', kind: 'post', v: 4, pinned: true},
  {key: 'pin-2', kind: 'poster', v: 1, pinned: true},
  {key: 'pin-3', kind: 'poster', v: 5, pinned: true},
  {key: 'c9', n: 9, kind: 'post', v: 5},
  {key: 'c8', n: 8, kind: 'post', v: 1, copy: {number: '02', headline: 'Pop Off.', sub: 'Orange · soda'}},
  {key: 'c7', n: 7, kind: 'post', v: 2, copy: {headline: 'Sunlight you can drink', label: 'Jùgo thoughts'}},
  {key: 'c6', n: 6, kind: 'photo'},
  {key: 'c5', n: 5, kind: 'post', v: 4},
  {key: 'c4', n: 4, kind: 'poster', v: 1},
  {key: 'c3', n: 3, kind: 'post', v: 2},
  {key: 'c2', n: 2, kind: 'post', v: 3},
  {key: 'c1', n: 1, kind: 'post', v: 1},
];

const gridCols = {4: 'xl:grid-cols-4', 5: 'xl:grid-cols-5', 6: 'xl:grid-cols-6'};

const templateGroups = [
  {key: 'posts', title: 'Feed posts', size: '4:5 · 1080 × 1350', component: SocialPost},
  {key: 'stories', title: 'Stories', size: '9:16 · 1080 × 1920', component: SocialStory},
  {key: 'storiesLight', title: 'Stories · light & photo', size: '9:16 · photos are references, swap in your own', component: SocialStory},
  {key: 'posters', title: 'Event posters', size: '2:3 · A-stand 60 × 90 cm', component: SocialPoster},
];

const RULES = [
  {t: 'Carousels over singles', d: 'Swipeable posts get saved and sent. The weekly photo dump is a carousel: 6–10 real, messy photos.'},
  {t: 'Reels find new people', d: 'Short, real, sound-on: the press, the pour, the queue. No talking heads needed.'},
  {t: 'Stories keep regulars', d: 'Where you are today, what’s left, polls. Low effort, every trading day.'},
  {t: 'Faces beat products', d: 'The three of you and your customers are the brand. Show hands, smiles, the stall.'},
  {t: 'Same look, every time', d: 'Templates, two colours, one pattern. Recognised in the scroll before the name is read.'},
  {t: 'Reply to everyone', d: 'Comments, DMs, Threads replies. A small brand wins by being the one that answers.'},
];
</script>
