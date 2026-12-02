<template>
  <main class="bg-cream text-forest">
    <!-- ── 00 Cover ─────────────────────────────────────────── -->
    <section class="relative flex min-h-screen items-center justify-center overflow-hidden py-16">
      <div class="absolute inset-0">
        <BrandPattern variant="check" :fg="COLORS.forest" :bg="COLORS.cream" :seed="heroSeed" :width="1600" :height="1000" :density="1.6"/>
        <BrandGrain :opacity="0.3"/>
      </div>

      <div class="relative w-11/12 xs:w-4/5 sm:w-3/5 lg:w-2/5 xl:w-1/3">
        <BrandReceipt tone="cream">
          <div class="flex flex-col items-center gap-2 pb-5 text-center">
            <BrandLogo class="h-12 text-forest sm:h-16"/>
            <p class="text-medium">/ hoo – goh /</p>
          </div>
          <div class="flex justify-between border-t border-dotted border-forest pt-4 text-small">
            <span>brand book · v1</span>
            <span>dec 2026</span>
          </div>
          <ol class="m-0 flex list-none flex-col gap-1 border-b border-dotted border-forest p-0 py-5">
            <li v-for="item in toc" :key="item.id">
              <a :href="`#${item.id}`" class="flex gap-3 text-medium text-forest no-underline hover:underline">
                <span>[ ]</span><span>{{ item.label }}</span><span class="ml-auto text-small opacity-70">{{ item.n }}</span>
              </a>
            </li>
          </ol>
          <p class="pt-4 text-center text-small">thanks mucho for scrolling. <br>follow us at @jugo.my</p>
        </BrandReceipt>
        <div class="mt-6 flex justify-center">
          <button type="button" class="rounded-full bg-forest px-5 py-3 text-label text-cream" @click="heroSeed++">
            Shuffle the check
          </button>
        </div>
      </div>
    </section>

    <!-- ── 01 Brand ─────────────────────────────────────────── -->
    <BrandSection id="brand" number="01" eyebrow="The brand" title="The cheeky purist." tone="cream"
      intro="Three friends, one juicer, a lot of oranges. Jùgo is Spanish for juice, said hoo-goh. We start with pressed orange and grow into a crew: Morning Club, merch, pop-ups.">
      <div class="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="flex flex-col gap-6">
          <p class="text-heading-4 uppercase">Serious about fruit. Never serious about itself.</p>
          <p class="text-large">
            Jùgo looks like a strict two-colour poster and talks like your funniest kaki. Every layout is fruit, type and one idea.
            The cheek comes from what we say and one signature twist, never from clutter. Take the logo off a post and it should
            still be obviously Jùgo.
          </p>
        </div>
        <div class="grid grid-cols-1 gap-4 xs:grid-cols-2">
          <div v-for="(t, i) in TRAITS" :key="t.name"
               class="flex flex-col gap-3 rounded-3xl p-6" :class="i % 3 === 0 ? 'bg-forest text-cream' : 'bg-sand text-forest'">
            <span class="text-label">0{{ i + 1 }}</span>
            <span class="text-heading-5 uppercase">{{ t.name }}.</span>
            <span class="text-medium">{{ t.line }}</span>
          </div>
        </div>
      </div>

      <div class="mt-16 grid gap-6 md:grid-cols-2">
        <div class="rounded-3xl border-2 border-forest p-6 sm:p-8">
          <p class="mb-5 text-label">We sound like</p>
          <ul class="m-0 flex list-none flex-col gap-4 p-0">
            <li v-for="line in VOICE.do" :key="line" class="flex items-start gap-3 text-large">
              <BrandDrops :size="22" class="mt-1 shrink-0"/>{{ line }}
            </li>
          </ul>
        </div>
        <div class="rounded-3xl bg-sand p-6 sm:p-8">
          <p class="mb-5 text-label">We never sound like</p>
          <ul class="m-0 flex list-none flex-col gap-4 p-0">
            <li v-for="line in VOICE.dont" :key="line" class="text-large line-through decoration-2 opacity-70">{{ line }}</li>
          </ul>
        </div>
      </div>
    </BrandSection>

    <!-- ── 02 Logo ──────────────────────────────────────────── -->
    <BrandSection id="logo" number="02" eyebrow="Logo" title="Hands off the wordmark." tone="forest"
      intro="Chunky, rounded, the Ù is a cup with two drops of fizz. Use it exactly as supplied, in one brand colour, on a plain ground.">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="flex aspect-square items-center justify-center rounded-3xl bg-cream p-8">
          <BrandLogo class="w-3/4 text-forest"/>
        </div>
        <div class="flex aspect-square items-center justify-center rounded-3xl border-2 border-cream p-8">
          <BrandLogo class="w-3/4 text-cream"/>
        </div>
        <div class="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl">
          <div class="absolute inset-0"><BrandPattern variant="check" :fg="COLORS.forest" :bg="COLORS.sage" :seed="3" :width="400" :height="400"/></div>
          <div class="relative rounded-2xl bg-cream px-6 py-5"><BrandLogo class="h-10 text-forest"/></div>
        </div>
        <div class="flex aspect-square items-center justify-center rounded-3xl bg-bark p-8">
          <BrandLogo class="w-3/4 text-sand"/>
        </div>
      </div>
      <div class="mt-4 grid grid-cols-1 gap-2 text-label sm:grid-cols-2 lg:grid-cols-4">
        <span>Green on cream · default</span><span>Cream on green</span><span>On a pattern: plate first</span><span>Sand on bark · merch</span>
      </div>

      <div class="mt-16 grid gap-4 lg:grid-cols-12">
        <div class="flex items-center justify-center gap-6 rounded-3xl bg-cream p-8 lg:col-span-5">
          <BrandMark class="h-28 text-forest"/>
          <div class="flex h-28 w-28 items-center justify-center rounded-full bg-forest">
            <BrandMark class="h-14 text-cream"/>
          </div>
          <div class="flex h-20 w-20 items-center justify-center rounded-2xl bg-pulp">
            <BrandMark class="h-10 text-forest"/>
          </div>
        </div>
        <div class="flex flex-col justify-between gap-6 rounded-3xl border-2 border-cream p-8 lg:col-span-7">
          <div class="flex flex-col gap-3">
            <span class="text-label">The U icon</span>
            <p class="text-heading-5 uppercase">The cup, on its own.</p>
            <p class="text-medium">For the Instagram avatar, cup lids, favicons, loyalty stamps and anywhere the wordmark is too wide. Same colour rules as the wordmark. The pronunciation lockup (wordmark + “/ hoo – goh /”) is for first impressions only: launch posts, the cup sticker, the website header.</p>
          </div>
          <div class="flex flex-wrap gap-3">
            <a href="/brand/jugo-wordmark.svg" download class="rounded-full bg-cream px-5 py-3 text-label text-forest no-underline">Wordmark SVG</a>
            <a href="/brand/jugo-u-icon.svg" download class="rounded-full border-2 border-cream px-5 py-3 text-label text-cream no-underline">U icon SVG</a>
          </div>
        </div>
      </div>

      <div class="mt-16 grid gap-10 lg:grid-cols-2">
        <div class="flex flex-col gap-5">
          <p class="text-heading-5 uppercase">Clear space.</p>
          <div class="flex items-center justify-center rounded-3xl bg-cream p-10">
            <div class="relative border-2 border-dashed border-pulp p-10">
              <BrandLogo class="h-16 align-top text-forest"/>
              <span class="absolute left-1 top-1 text-label text-forest">x</span>
            </div>
          </div>
          <p class="text-medium">x = the height of the big drop × 2, on every side. Smallest size: 24 px tall on screen, 15 mm in print.</p>
        </div>
        <div class="flex flex-col gap-5">
          <p class="text-heading-5 uppercase">Don’t.</p>
          <div class="grid grid-cols-2 gap-3">
            <div v-for="d in logoDonts" :key="d.label" class="flex flex-col gap-2">
              <div class="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl" :class="d.ground">
                <div v-if="d.pattern" class="absolute inset-0"><BrandPattern variant="pour" :fg="COLORS.pulp" :bg="COLORS.cream" :seed="2"/></div>
                <BrandLogo class="relative h-10" :class="d.logo" :style="d.style"/>
              </div>
              <span class="text-small">✕ {{ d.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </BrandSection>

    <!-- ── 03 Colour ────────────────────────────────────────── -->
    <BrandSection id="colour" number="03" eyebrow="Colour" title="Green leads. Fruit pops." tone="cream"
      intro="Two core colours do almost all the work. Beige and brown warm them up. Fruit colours are earned: they only show up when that fruit is in the cup.">
      <div v-for="group in PALETTE" :key="group.group" class="mb-12">
        <div class="mb-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <p class="text-heading-6 uppercase">{{ group.group }}</p>
          <p class="text-medium sm:w-1/2 sm:text-right">{{ group.note }}</p>
        </div>
        <div class="grid gap-4" :class="group.swatches.length === 2 ? 'sm:grid-cols-2' : 'grid-cols-1 xs:grid-cols-2 lg:grid-cols-4'">
          <button v-for="s in group.swatches" :key="s.key" type="button"
                  class="flex flex-col justify-between gap-10 rounded-3xl p-6 text-left ring-forest/20"
                  :class="[group.swatches.length === 2 ? 'min-h-72' : 'min-h-56', s.key === 'cream' ? 'ring-2' : '']"
                  :style="{backgroundColor: s.hex, color: COLORS[s.on]}"
                  @click="copy(s.hex)">
            <div class="flex items-start justify-between gap-3">
              <span class="text-heading-5 uppercase">{{ s.name }}</span>
              <span class="text-label">{{ s.share }}</span>
            </div>
            <div class="flex flex-col gap-2">
              <span class="text-medium">{{ s.role }}</span>
              <span class="text-label">{{ copied === s.hex ? 'Copied' : s.hex }} · rgb {{ s.rgb }} · {{ s.key }}</span>
            </div>
          </button>
        </div>
      </div>

      <div class="mb-12">
        <div class="mb-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <p class="text-heading-6 uppercase">Fruit accents</p>
          <p class="text-medium sm:w-1/2 sm:text-right">One accent per fruit, max 10% of a piece, only on pieces about that fruit. New fruit? Fill the next slot.</p>
        </div>
        <div class="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
          <div v-for="a in ACCENTS" :key="a.key"
               class="flex min-h-56 flex-col justify-between gap-6 rounded-3xl p-6"
               :class="a.hex ? '' : 'border-2 border-dashed border-forest/40'"
               :style="a.hex ? {backgroundColor: a.hex, color: COLORS.forest} : {}">
            <div class="flex flex-col items-start gap-4">
              <span class="rounded-full border-2 border-current px-3 py-1 text-label">{{ a.status }}</span>
              <span class="text-heading-5 uppercase">{{ a.fruit }}</span>
            </div>
            <div class="flex flex-col gap-2">
              <span class="text-medium">{{ a.hex ? a.product : 'Reserved for the next fruit. Pick a hex that passes with green text.' }}</span>
              <span class="text-label">{{ a.hex ? `${a.name} · ${a.hex} · ${a.key}` : 'slot · —' }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="grid gap-10 lg:grid-cols-2">
        <div class="flex flex-col gap-5">
          <p class="text-heading-6 uppercase">The ratio</p>
          <div class="flex h-24 overflow-hidden rounded-3xl border-2 border-forest">
            <div class="flex w-3/5 items-end bg-forest p-3 text-label text-cream">60 green</div>
            <div class="flex w-3/10 items-end bg-cream p-3 text-label">30 cream</div>
            <div class="flex w-1/20 bg-sand"/>
            <div class="flex w-1/40 bg-bark"/>
            <div class="flex w-1/40 bg-pulp"/>
          </div>
          <p class="text-medium">Flip green and cream freely: alternate posts so the Instagram grid reads as a checkerboard. Earth and accent never go above 10% combined.</p>
        </div>
        <div class="flex flex-col gap-5">
          <p class="text-heading-6 uppercase">Text on ground</p>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div v-for="p in PAIRINGS" :key="p.bg + p.fg" class="flex aspect-square flex-col justify-between rounded-2xl p-3"
                 :class="p.bg === 'cream' ? 'ring-2 ring-forest/20' : ''"
                 :style="{backgroundColor: COLORS[p.bg], color: COLORS[p.fg]}">
              <span class="text-heading-4">Aa</span>
              <span class="text-small font-semibold">{{ p.ratio }} : 1<br>{{ p.use }}</span>
            </div>
          </div>
          <p class="text-medium">Anything not on this grid fails. Cream never sits on orange, kraft or melon.</p>
        </div>
      </div>
    </BrandSection>

    <!-- ── 04 Type ──────────────────────────────────────────── -->
    <BrandSection id="type" number="04" eyebrow="Type" title="Two fonts. Three sizes." tone="forest"
      intro="Archivo Black shouts, Montserrat explains. A layout never uses more than three sizes: headline, body, label.">
      <div class="grid gap-6 lg:grid-cols-2">
        <div class="flex flex-col justify-between gap-10 rounded-3xl bg-cream p-6 text-forest sm:p-10">
          <div class="flex items-start justify-between">
            <span class="text-label">Display · headlines</span>
            <span class="text-label">400 only</span>
          </div>
          <span class="font-display text-display normal-case">Aa Ùù</span>
          <div class="flex flex-col gap-2">
            <span class="text-heading-5">ARCHIVO BLACK</span>
            <span class="text-medium break-all">ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789 .,&amp;@RM</span>
          </div>
        </div>
        <div class="flex flex-col justify-between gap-10 rounded-3xl border-2 border-cream p-6 sm:p-10">
          <div class="flex items-start justify-between">
            <span class="text-label">Body · labels</span>
            <span class="text-label">500 · 600</span>
          </div>
          <span class="text-display font-body font-semibold normal-case">Aa</span>
          <div class="flex flex-col gap-2">
            <span class="text-heading-5 font-body font-bold">Montserrat</span>
            <span class="text-medium break-all">abcdefghijklmnopqrstuvwxyz 0123456789 · orange · soda</span>
          </div>
        </div>
      </div>

      <div class="mt-12 flex flex-col border-t-2 border-cream">
        <div v-for="row in typeScale" :key="row.cls" class="grid gap-3 border-b-2 border-cream py-6 lg:grid-cols-12 lg:items-baseline">
          <div class="flex flex-col gap-1 lg:col-span-3">
            <span class="text-label">{{ row.name }}</span>
            <code class="text-small opacity-75">.{{ row.cls }}</code>
          </div>
          <span class="lg:col-span-6" :class="row.cls">{{ row.sample }}</span>
          <span class="text-small lg:col-span-3 lg:text-right">{{ row.rule }}</span>
        </div>
      </div>

      <p class="mt-8 text-medium lg:w-3/5">
        Avoid: script fonts, thin weights, italics in headlines, centred paragraphs, exclamation marks.
        Lowercase is allowed in one place only: the receipt.
      </p>
    </BrandSection>

    <!-- ── 05 Patterns ──────────────────────────────────────── -->
    <BrandSection id="patterns" number="05" eyebrow="Patterns" title="Never flat again." tone="cream"
      intro="Six patterns, each with one job. Pick the one the playbook names, choose a colourway, hit shuffle until it feels right, download.">
      <div class="flex flex-col gap-16">
        <article v-for="(p, i) in PATTERNS" :key="p.variant" class="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div class="lg:col-span-6" :class="i % 2 ? 'lg:order-2' : ''">
            <div class="relative aspect-4/5 overflow-hidden rounded-3xl">
              <BrandPattern
                :ref="(el) => (patternRefs[p.variant] = el)"
                :variant="p.variant"
                :fg="COLORS[way(p)[1]]"
                :bg="COLORS[way(p)[0]]"
                :accent="way(p)[2] ? COLORS[way(p)[2]] : ''"
                :seed="state[p.variant].seed"
                :density="state[p.variant].density"
              />
              <BrandGrain :opacity="0.2"/>
              <span class="absolute left-4 top-4 rounded-full bg-cream px-3 py-2 text-label text-forest">seed {{ state[p.variant].seed }}</span>
            </div>
          </div>
          <div class="flex flex-col gap-6 lg:col-span-6" :class="i % 2 ? 'lg:order-1' : ''">
            <div class="flex flex-col gap-3">
              <span class="text-label">0{{ i + 1 }} · {{ p.tag }}</span>
              <h3 class="text-heading-2 uppercase">{{ p.name }}.</h3>
              <p class="text-large">{{ p.mood }}</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <span v-for="u in p.use" :key="u" class="rounded-full bg-sand px-3 py-1.5 text-small font-semibold">{{ u }}</span>
            </div>
            <p class="border-l-0 border-t-2 border-forest pt-4 text-medium"><b>Rule:</b> {{ p.rule }}</p>

            <div class="flex flex-col gap-3">
              <span class="text-label">Colourways</span>
              <div class="flex gap-3">
                <button v-for="(w, wi) in p.ways" :key="wi" type="button"
                        class="relative h-16 w-16 overflow-hidden rounded-2xl"
                        :class="state[p.variant].way === wi ? 'ring-4 ring-forest ring-offset-2 ring-offset-cream' : 'ring-1 ring-forest/20'"
                        :aria-label="`Colourway ${w.join(' / ')}`"
                        @click="state[p.variant].way = wi">
                  <BrandPattern :variant="p.variant" :fg="COLORS[w[1]]" :bg="COLORS[w[0]]" :accent="w[2] ? COLORS[w[2]] : ''" :seed="4" :width="160" :height="160"/>
                </button>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <button type="button" class="rounded-full bg-forest px-5 py-3 text-label text-cream" @click="state[p.variant].seed++">Shuffle</button>
              <button type="button" class="rounded-full border-2 border-forest px-5 py-3 text-label"
                      @click="state[p.variant].density = state[p.variant].density >= 1.5 ? 0.6 : +(state[p.variant].density + 0.3).toFixed(1)">
                Scale {{ state[p.variant].density }}×
              </button>
              <button type="button" class="rounded-full border-2 border-forest px-5 py-3 text-label" @click="patternRefs[p.variant]?.download()">Download SVG</button>
            </div>
          </div>
        </article>

        <div class="grid gap-8 rounded-3xl bg-sand p-6 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div class="relative aspect-video overflow-hidden rounded-2xl bg-forest">
            <BrandGrain :opacity="0.5"/>
            <span class="absolute bottom-4 left-4 text-heading-4 text-cream">+ GRAIN.</span>
          </div>
          <div class="flex flex-col gap-3">
            <span class="text-label">Modifier · not a pattern</span>
            <p class="text-heading-5 uppercase">Grain on everything flat.</p>
            <p class="text-medium">A light film grain over flat colour, patterns and photos (15–35%) makes print and screen feel the same: warm, a bit analogue, never glossy. In code: <code>&lt;BrandGrain/&gt;</code>. In Canva/Figma: noise layer, multiply, 20%.</p>
          </div>
        </div>
      </div>
    </BrandSection>

    <!-- ── 06 Devices ───────────────────────────────────────── -->
    <BrandSection id="devices" number="06" eyebrow="Signature devices" title="One wink per piece." tone="sand"
      intro="These five tricks make Jùgo recognisable without the logo. Use one per layout, two when a pattern is absent. Never three.">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div v-for="d in DEVICES" :key="d.key" class="flex flex-col gap-5 rounded-3xl bg-cream p-6">
          <div class="flex h-44 items-center justify-center">
            <div v-if="d.key === 'uframe'" class="relative h-40 w-30 overflow-hidden rounded-b-full">
              <img src="/media/products/web/kulture-club.jpg" alt="" class="h-full w-full object-cover object-[50%_62%]" loading="lazy">
            </div>
            <BrandDrops v-else-if="d.key === 'drops'" :size="110" class="text-forest"/>
            <BrandSticker v-else-if="d.key === 'sticker'" class="text-heading-6" tone="forest" ring="cream">Jom sip.</BrandSticker>
            <span v-else-if="d.key === 'stop'" class="flex items-end gap-1 text-heading-2">SIP<BrandDrops :size="22" class="mb-2"/></span>
            <div v-else class="w-full"><BrandReceipt tone="sand"><p class="text-small">[ ] pulp fiction<br>[ ] pop off</p></BrandReceipt></div>
          </div>
          <span class="text-heading-6 uppercase">{{ d.name }}</span>
          <span class="text-small">{{ d.line }}</span>
        </div>
      </div>

      <div class="mt-16 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div class="relative overflow-hidden rounded-3xl lg:col-span-5">
          <img src="/media/products/web/kulture-club.jpg" alt="A Jùgo Kulture Club cup on sunlit asphalt with a hard shadow" class="block aspect-3/4 w-full object-cover" loading="lazy">
          <BrandSticker class="absolute left-5 top-5 text-small" tone="forest" ring="cream">The look.</BrandSticker>
        </div>
        <div class="flex flex-col gap-6 lg:col-span-7">
          <span class="text-label">Photography</span>
          <p class="text-heading-2 uppercase">Real sun. Real street.</p>
          <p class="text-large">This shot is the reference for every product photo. Shoot outside, the cup on whatever the street gives you: asphalt, a kerb, a counter.</p>
          <div class="grid gap-4 sm:grid-cols-2">
            <div v-for="rule in photoRules" :key="rule.t" class="flex flex-col gap-2 border-t-2 border-forest pt-4">
              <span class="font-display uppercase">{{ rule.t }}</span>
              <span class="text-medium">{{ rule.d }}</span>
            </div>
          </div>
        </div>
      </div>
    </BrandSection>

    <!-- ── 07 Playbook ──────────────────────────────────────── -->
    <BrandSection id="playbook" number="07" eyebrow="Playbook" title="Pick a row. Done." tone="forest"
      intro="The anti-decision-fatigue table. Find what you’re making, follow the row. If it isn’t here, it’s the nearest row.">
      <div class="overflow-x-auto rounded-3xl border-2 border-cream">
        <table class="w-full min-w-3xl border-collapse text-left">
          <thead>
            <tr class="text-label">
              <th v-for="h in ['Making', 'Ground', 'Pattern', 'Device', 'Accent', 'Headline']" :key="h" class="border-b-2 border-cream p-4 font-semibold">{{ h }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in RECIPES" :key="r.piece" class="text-medium">
              <td class="border-b border-cream/30 p-4 font-display uppercase">{{ r.piece }}</td>
              <td class="border-b border-cream/30 p-4">{{ r.ground }}</td>
              <td class="border-b border-cream/30 p-4">{{ r.pattern }}</td>
              <td class="border-b border-cream/30 p-4">{{ r.device }}</td>
              <td class="border-b border-cream/30 p-4">{{ r.accent }}</td>
              <td class="border-b border-cream/30 p-4">{{ r.headline }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-12 grid gap-10 lg:grid-cols-2">
        <div class="flex flex-col gap-5">
          <p class="text-heading-5 uppercase">Before you post.</p>
          <ol class="m-0 flex list-none flex-col gap-3 p-0">
            <li v-for="(c, i) in CHECKLIST" :key="c" class="flex gap-4 border-b border-cream/30 pb-3 text-medium">
              <span class="font-display">0{{ i + 1 }}</span>{{ c }}
            </li>
          </ol>
        </div>
        <div class="flex flex-col gap-5">
          <p class="text-heading-5 uppercase">The grid rhythm.</p>
          <div class="grid w-full grid-cols-3 gap-1.5 sm:w-4/5">
            <div v-for="(g, i) in gridPlan" :key="i" class="relative flex aspect-4/5 items-end overflow-hidden p-2" :class="g.cls">
              <img v-if="g.photo" :src="g.photo" alt="" class="absolute inset-0 h-full w-full object-cover" loading="lazy">
              <div v-if="g.pattern" class="absolute inset-0">
                <BrandPattern :variant="g.pattern" :fg="COLORS[g.fg]" :bg="COLORS[g.bg]" :accent="g.accent ? COLORS[g.accent] : ''" :seed="i + 3" :width="200" :height="250"/>
              </div>
              <span class="relative rounded-full bg-cream px-2 py-1 text-small font-semibold text-forest">{{ g.label }}</span>
            </div>
          </div>
          <p class="text-medium">Every row of three: one green, one cream, one photo or pattern. Never two patterns side by side.</p>
        </div>
      </div>
    </BrandSection>

    <!-- ── 08 In use ────────────────────────────────────────── -->
    <BrandSection id="in-use" number="08" eyebrow="In use" title="What it looks like." tone="cream"
      intro="Every mock-up follows a playbook row. Copy the layout, swap the words.">
      <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <!-- Morning Club poster -->
        <figure class="m-0 flex flex-col gap-3">
          <div class="relative flex aspect-4/5 flex-col justify-between overflow-hidden rounded-2xl p-5">
            <div class="absolute inset-0"><BrandPattern variant="check" :fg="COLORS.forest" :bg="COLORS.sage" :seed="11" :width="400" :height="500"/></div>
            <BrandGrain :opacity="0.3"/>
            <BrandLogo class="relative h-7 text-cream"/>
            <div class="relative flex flex-col gap-3 rounded-2xl bg-cream p-5">
              <span class="text-heading-4 uppercase">Morning<br>Club.</span>
              <div class="flex items-center justify-between border-t border-dotted border-forest pt-3 text-label">
                <span>Sat · 8am · [place]</span><BrandDrops :size="26"/>
              </div>
            </div>
          </div>
          <figcaption class="text-small">Morning Club · Green + Warp Check + Drops</figcaption>
        </figure>

        <!-- Product post -->
        <figure class="m-0 flex flex-col gap-3">
          <div class="relative flex aspect-4/5 flex-col justify-between overflow-hidden rounded-2xl bg-cream p-5 ring-1 ring-forest/15">
            <div class="flex items-center justify-between">
              <BrandLogo class="h-6 text-forest"/><span class="text-label">No. 01</span>
            </div>
            <div class="relative mx-auto h-1/2 w-1/2 overflow-hidden rounded-b-full">
              <img src="/media/products/web/kulture-club.jpg" alt="" class="h-full w-full object-cover object-[50%_60%]" loading="lazy">
            </div>
            <div class="flex items-end justify-between gap-2">
              <span class="text-heading-5 uppercase">Kulture<br>Club.</span>
              <BrandSticker class="text-small" tone="pulp" ring="cream">RM[—]</BrandSticker>
            </div>
            <BrandGrain :opacity="0.15"/>
          </div>
          <figcaption class="text-small">Product post · Cream + U-frame + real photo</figcaption>
        </figure>

        <!-- Pop-up announcement -->
        <figure class="m-0 flex flex-col gap-3">
          <div class="relative flex aspect-4/5 items-center justify-center overflow-hidden rounded-2xl p-5">
            <div class="absolute inset-0"><BrandPattern variant="pour" :fg="COLORS.forest" :bg="COLORS.cream" :seed="8" :width="400" :height="500"/></div>
            <BrandGrain :opacity="0.25"/>
            <div class="relative flex flex-col items-center gap-4 rounded-2xl bg-forest px-6 py-8 text-center text-cream">
              <span class="text-heading-4 uppercase">Popping<br>up.</span>
              <span class="text-label">[venue] · [date]</span>
            </div>
            <BrandSticker class="absolute right-5 top-6 text-small" tone="cream" ring="forest" :tilt="8">Sat</BrandSticker>
          </div>
          <figcaption class="text-small">Pop-up · Pour Stripes + plate + Sticker</figcaption>
        </figure>

        <!-- Merch -->
        <figure class="m-0 flex flex-col gap-3">
          <div class="relative flex aspect-4/5 items-center justify-center overflow-hidden rounded-2xl bg-sand p-5">
            <svg viewBox="0 0 200 220" class="w-4/5" role="img" aria-label="Bark tee with Jùgo Morning Club print">
              <path d="M62 12 L84 4 Q100 20 116 4 L138 12 L196 46 L176 88 L150 74 L150 216 L50 216 L50 74 L24 88 L4 46 Z" :fill="COLORS.bark"/>
              <g :transform="`translate(68 74) scale(${64 / WORDMARK.width})`" :fill="COLORS.sand">
                <path v-for="(d, k) in WORDMARK.paths" :key="k" :d="d"/>
              </g>
              <text x="100" y="108" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="600" font-size="7" letter-spacing="2" :fill="COLORS.sand">MORNING CLUB</text>
              <circle cx="92" cy="128" r="5" :fill="COLORS.sand"/><circle cx="102" cy="133" r="2.4" :fill="COLORS.sand"/>
            </svg>
          </div>
          <figcaption class="text-small">Merch · Bark tee, sand print, Drops</figcaption>
        </figure>
      </div>
    </BrandSection>

    <!-- ── Footer ───────────────────────────────────────────── -->
    <footer class="relative overflow-hidden bg-forest py-16 text-cream">
      <div class="absolute inset-0 opacity-25">
        <BrandPattern variant="words" :fg="COLORS.sage" :bg="COLORS.forest" :seed="1" :width="1600" :height="400"/>
      </div>
      <div class="container relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div class="flex flex-col gap-4">
          <BrandLogo class="h-14 self-start text-cream"/>
          <p class="text-medium">Brand book v1 · source of truth: <code>app/utils/brand.js</code> + <code>tailwind.css</code></p>
          <NuxtLink to="/social-media" class="self-start rounded-full bg-cream px-5 py-3 text-label text-forest no-underline">Social playbook →</NuxtLink>
        </div>
        <div class="flex flex-col gap-2 lg:w-2/5">
          <span class="text-label">Still needed</span>
          <span class="text-medium">One photo per drink in the reference style (Pulp Fiction, Pop Off, Sweet Spot) · Morning Club date and place.</span>
        </div>
      </div>
    </footer>
  </main>
</template>

<script setup>
import {WORDMARK} from '~/utils/brandMarks.js';
import {COLORS, PALETTE, ACCENTS, PAIRINGS, PATTERNS, TRAITS, VOICE, DEVICES, RECIPES, CHECKLIST} from '~/utils/brand.js';

definePageMeta({layout: false});

useHead({
  title: 'Jùgo · Brand book',
  meta: [{name: 'robots', content: 'noindex'}],
});

const heroSeed = ref(4);

const toc = [
  {id: 'brand', label: 'the brand', n: '01'},
  {id: 'logo', label: 'logo', n: '02'},
  {id: 'colour', label: 'colour', n: '03'},
  {id: 'type', label: 'type', n: '04'},
  {id: 'patterns', label: 'patterns', n: '05'},
  {id: 'devices', label: 'signature devices', n: '06'},
  {id: 'playbook', label: 'playbook', n: '07'},
  {id: 'in-use', label: 'in use', n: '08'},
];

const state = reactive(Object.fromEntries(PATTERNS.map((p, i) => [p.variant, {seed: p.seed ?? i + 2, way: 0, density: 1}])));
const patternRefs = {};
const way = (p) => p.ways[state[p.variant].way];

const copied = ref('');
async function copy(hex) {
  try {
    await navigator.clipboard.writeText(hex);
    copied.value = hex;
    setTimeout(() => (copied.value = ''), 1200);
  } catch {
    // clipboard blocked: the hex is visible on the swatch anyway
  }
}

const photoRules = [
  {t: 'Hard sun', d: 'Direct light, one crisp shadow. Morning or late afternoon. No flash, no softbox.'},
  {t: 'Real ground', d: 'Asphalt, concrete, a wooden counter. Never a studio backdrop or a fruit splash.'},
  {t: 'Sticker to camera', d: 'The cup’s wordmark faces the lens. The cup is the U-frame, so nothing else is needed.'},
  {t: 'Untouched colour', d: 'The juice brings the orange. Warm it slightly, never filter it.'},
];

const logoDonts = [
  {label: 'Stretch or squash', ground: 'bg-cream', logo: 'text-forest', style: {transform: 'scaleX(1.5)'}},
  {label: 'Recolour in an accent', ground: 'border-2 border-cream/40', logo: 'text-melon'},
  {label: 'Straight on a pattern', ground: '', logo: 'text-forest', pattern: true},
  {label: 'Rotate or tilt', ground: 'bg-sand', logo: 'text-forest', style: {transform: 'rotate(-12deg)'}},
];

const typeScale = [
  {name: 'Display', cls: 'text-display', sample: 'Jom sip.', rule: 'Posters, covers. 1–3 words.'},
  {name: 'Heading 1', cls: 'text-heading-1', sample: 'PULP FICTION.', rule: 'Caps, ends in a full stop.'},
  {name: 'Heading 4', cls: 'text-heading-4', sample: '100% ORANGES. THAT’S IT.', rule: 'Subhead, ⅓ of the headline.'},
  {name: 'Body', cls: 'text-medium', sample: 'Fresh oranges, pressed in front of you. Come by, say hi, grab a Jùgo.', rule: 'Montserrat 500, sentence case.'},
  {name: 'Label', cls: 'text-label', sample: 'No. 01 · Orange + soda · @jugo.my', rule: 'Montserrat 600, caps, 0.2em.'},
];

const gridPlan = [
  {label: 'product', cls: 'bg-cream ring-1 ring-cream'},
  {label: 'event', pattern: 'check', fg: 'cream', bg: 'forest'},
  {label: 'quote', cls: 'bg-forest ring-1 ring-cream'},
  {label: 'quote', cls: 'bg-forest ring-1 ring-cream'},
  {label: 'photo', photo: '/media/products/web/kulture-club.jpg'},
  {label: 'menu', cls: 'bg-cream'},
  {label: 'lineup', pattern: 'slice', fg: 'forest', bg: 'cream', accent: 'pulp'},
  {label: 'product', cls: 'bg-cream'},
  {label: 'club', pattern: 'drops', fg: 'sage', bg: 'forest'},
];
</script>
