---
title: "Session Rates"
title_hidden: false
description_hidden: true
meta_title: "Therapy Rates in Maryland, Virginia, Washington, DC & Florida | Grey Wellness"
description: "Session rates for bilingual virtual therapy in Maryland, Virginia, Washington, DC, and Florida. View evaluation, individual and group therapy fees, and reduced-fee options."
date: "git Last Modified"
date_hidden: true
permalink: /en/rates/
layout: layouts/base.njk
templateEngineOverride: njk,md
---

<p class="chapter-intro text-lg">Virtual therapy for adults throughout Maryland, Virginia, Washington, DC, and Florida, in English and Spanish. Below are the session fees at Grey Wellness.</p>

## Session fees

<div class="not-prose rate-list text-foreground my-6">
<p class="text-right text-sm text-muted mb-2">Rate</p>
<dl>
<div class="flex items-center justify-between gap-6 border-b border-border py-5"><dt class="font-medium"><a href="#contact-form" class="text-primary underline">Free consultation</a><span class="block mt-1 text-sm font-normal text-muted">15 min</span></dt><dd class="shrink-0 text-xl font-semibold">$0</dd></div>
<div class="flex items-center justify-between gap-6 border-b border-border py-5"><dt class="font-medium">New client evaluation<span class="block mt-1 text-sm font-normal text-muted">90 min</span></dt><dd class="shrink-0 text-xl font-semibold">$230</dd></div>
<div class="flex items-center justify-between gap-6 border-b border-border py-5"><dt class="font-medium">Individual psychotherapy<span class="block mt-1 text-sm font-normal text-muted">60 min</span></dt><dd class="shrink-0 text-xl font-semibold">$190</dd></div>
<div class="flex items-center justify-between gap-6 border-b border-border py-5"><dt class="font-medium">Individual psychotherapy<span class="block mt-1 text-sm font-normal text-muted">45 min</span></dt><dd class="shrink-0 text-xl font-semibold">$160</dd></div>
<div class="flex items-center justify-between gap-6 border-b border-border py-5"><dt class="font-medium">Individual psychotherapy<span class="block mt-1 text-sm font-normal text-muted">30 min</span></dt><dd class="shrink-0 text-xl font-semibold">$120</dd></div>
<div class="flex items-center justify-between gap-6 border-b border-border py-5"><dt class="font-medium"><a href="/en/pages/groups/" class="text-primary underline">Group therapy</a><span class="block mt-1 text-sm font-normal text-muted">Per session</span></dt><dd class="shrink-0 text-xl font-semibold">$75</dd></div>
</dl>
</div>

## Reduced-fee options

A limited number of reduced-fee spots are available on a case-by-case basis. If cost is a concern, please ask during your free consultation so we can discuss the options available.

<div id="contact-form" class="not-prose mt-12 {{ consultationLayout.grid }}">
  <div class="min-w-0">
    <p class="mb-3 text-xs font-bold uppercase tracking-widest text-primary">Ready to get started?</p>
    <h2 class="text-2xl md:text-3xl font-bold text-foreground mb-4">Questions about session fees?</h2>
    <p class="leading-relaxed text-muted">Fill out the form and we'll be in touch within 1–2 business days.</p>
  </div>
  <div class="{{ consultationLayout.panel }}">
    {% from 'macros/google-form.njk' import googleForm %}
    {% set contactFields = [
      { label: "Name", placeholder: "Your full name", type: "text", entry: "entry.1227396429", required: true },
      { label: "Phone", placeholder: "(555) 555-5555", type: "tel", entry: "entry.1797015219", required: true },
      { label: "Email", placeholder: "you@example.com", type: "email", entry: "entry.530090678", required: true },
      { label: "Best time to call", placeholder: "e.g. weekday mornings", type: "text", entry: "entry.653282957", required: false },
      { label: "Preferred language", placeholder: "Select one", type: "select", entry: "entry.1926704313", required: false, default: "English", options: [{ value: "English", label: "English" }, { value: "Español", label: "Español" }] },
      { label: "How did you hear about us?", placeholder: "Select one", type: "select", entry: "entry.384378261", required: false, options: [{ value: "Google search/Busqueda de Google", label: "Google search" }, { value: "Ad/Aviso publicitario", label: "Ad" }, { value: "Instagram", label: "Instagram" }, { value: "Facebook", label: "Facebook" }, { value: "Friend / Amigx", label: "Friend" }, { value: "Doc Referral / Referido", label: "Doctor referral" }, { value: "Other", label: "Other" }] }
    ] %}
    {{ googleForm(
      formResponseId="1FAIpQLSch3XOLgnmjGqzqAhU-N6z-JEa6gAB-QYBP7JQFpcoTLmAi7g",
      fields=contactFields,
      uid="investment-en",
      submitLabel="Send Message",
      successTitle="Message sent!",
      successBody="Thank you for reaching out. I'll be in touch within 1–2 business days."
    ) }}
  </div>
</div>
