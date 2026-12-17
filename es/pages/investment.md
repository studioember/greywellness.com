---
title: "Tarifas de las sesiones"
title_hidden: false
description_hidden: true
meta_title: "Tarifas de terapia en Maryland, Virginia, Washington, DC y Florida | Grey Wellness"
eleventyComputed:
  description: "Tarifas de terapia virtual. {{ rates[lang].paymentPolicy }}"
date: "git Last Modified"
date_hidden: true
permalink: /es/rates/
layout: layouts/base.njk
templateEngineOverride: njk,md
---

<p class="chapter-intro text-lg">Terapia virtual para personas adultas en todo Maryland, Virginia, Washington, DC y Florida, en español e inglés. A continuación encontrarás los honorarios de las sesiones en Grey Wellness.</p>

## Honorarios por sesión

{% include 'components/session-rates.njk' %}

## Opciones de tarifa reducida

Disponemos de un número limitado de plazas con tarifa reducida, según cada caso. Si el costo te preocupa, coméntalo durante tu consulta gratuita para conversar sobre las opciones disponibles.

<div id="contact-form" class="not-prose mt-12 {{ consultationLayout.grid }}">
  <div class="min-w-0">
    <p class="mb-3 text-xs font-bold uppercase tracking-widest text-primary">¿Lista para empezar?</p>
    <h2 class="text-2xl md:text-3xl font-bold text-foreground mb-4">Conversemos.</h2>
    <p class="leading-relaxed text-muted">Completa el formulario y nos pondremos en contacto en 1–2 días hábiles.</p>
  </div>
  <div class="{{ consultationLayout.panel }}">
    {% from 'macros/google-form.njk' import googleForm %}
    {% set contactFields = [
      { label: "Nombre", placeholder: "Su nombre completo", type: "text", entry: "entry.1227396429", required: true },
      { label: "Teléfono", placeholder: "(555) 555-5555", type: "tel", entry: "entry.1797015219", required: true },
      { label: "Correo electrónico", placeholder: "usted@ejemplo.com", type: "email", entry: "entry.530090678", required: true },
      { label: "Mejor hora para contactarle", placeholder: "ej. mañanas entre semana", type: "text", entry: "entry.653282957", required: false },
      { label: "Idioma preferido", placeholder: "Seleccione uno", type: "select", entry: "entry.1926704313", required: false, default: "Español", options: [{ value: "Español", label: "Español" }, { value: "English", label: "English" }] },
      { label: "¿Cómo se enteró de nosotros?", placeholder: "Seleccione uno", type: "select", entry: "entry.384378261", required: false, options: [{ value: "Google search/Busqueda de Google", label: "Búsqueda de Google" }, { value: "Ad/Aviso publicitario", label: "Anuncio" }, { value: "Instagram", label: "Instagram" }, { value: "Facebook", label: "Facebook" }, { value: "Friend / Amigx", label: "Amigx" }, { value: "Doc Referral / Referido", label: "Referido por un doctor" }, { value: "Other", label: "Otro" }] }
    ] %}
    {{ googleForm(
      formResponseId="1FAIpQLSch3XOLgnmjGqzqAhU-N6z-JEa6gAB-QYBP7JQFpcoTLmAi7g",
      fields=contactFields,
      uid="investment-es",
      submitLabel="Enviar Mensaje",
      successTitle="¡Mensaje enviado!",
      successBody="Gracias por escribir. Me pondré en contacto en 1–2 días hábiles."
    ) }}
  </div>
</div>
