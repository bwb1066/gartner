/**
 * Site-specific configuration for the Adobe Web SDK / AEP integration
 * (websdk.js, personalization.js, demo-panel.js). Centralizing these values
 * here is what makes those three modules portable across sites — copy them
 * verbatim and only this file needs to change.
 *
 * Gartner: four executive audiences + one signed-in Gartner client.
 */
export default {
  // The XDM tenant namespace every custom field goes under. IMPORTANT: an
  // AEP tenant id is assigned ONCE PER IMS ORG, not chosen per site or field
  // group — every site sharing the same Adobe org/datastream must use the
  // exact same value here (visible in AEP's schema editor as the custom
  // field group's top-level object, e.g. `_demosystem4`). Don't invent a
  // per-site string; copy it from the real schema. Leave as a placeholder
  // until one exists — events will simply fail schema validation
  // (harmlessly) until it's corrected.
  tenantId: '_yourtenantid',

  // This replica's identifier, included on every tracked event so a
  // datastream/schema SHARED across multiple sites can still be filtered
  // per site (e.g. in a CJA workspace or a query). Required.
  site: 'gartner',

  // Custom DOM event a chat/assistant widget on this site dispatches, with
  // detail: { role: 'assistant', prompt, recommendations }. Set to undefined
  // (or delete the line) if this site has no chat widget.
  chatEventName: 'brand-concierge:message',

  // AJO/Target decision scope label used by the demo panel's persona-switch
  // event. Purely a label for the inspector — doesn't need to exist as a
  // real activity.
  decisionScope: 'homepage-insights',

  // Audience segments this site cares about. `match` classifies free text
  // (a chat turn, a product name, page content — whatever a signal source
  // passes to `classify()`) into a segment; the demo panel also uses
  // `key`/`label` to build its persona-switcher buttons. Leave as an empty
  // array if this site has no audience/personalization concept yet — the
  // demo panel will just show an "Anonymous" toggle with no personas.
  audiences: [
    {
      // Runs technology: AI strategy, enterprise architecture, infrastructure, cybersecurity.
      key: 'it_leader',
      label: 'CIO & IT Leader',
      match: /\bcio\b|\bit\b|technolog|\bai\b|genai|agentic|agent|infrastructure|cloud|architecture|cyber|security|software|data|analytics|magic quadrant|hype cycle|symposium/i,
    },
    {
      // Owns the numbers: budgets, planning, controllership, finance transformation.
      key: 'finance_leader',
      label: 'CFO & Finance Leader',
      match: /\bcfo\b|financ|budget|cost|spend|forecast|planning|controller|accounting|audit|risk|treasury|capital|margin|tax/i,
    },
    {
      // Leads people: talent, workforce planning, leadership, culture.
      key: 'hr_leader',
      label: 'CHRO & HR Leader',
      match: /\bchro\b|\bhr\b|human resources|talent|recruit|hiring|workforce|employee|culture|leadership development|learning|compensation|dei/i,
    },
    {
      // Drives growth: marketing, sales, customer experience, product.
      key: 'growth_leader',
      label: 'CMO & Sales Leader',
      match: /\bcmo\b|marketing|brand|sales|seller|revenue|growth|customer|\bcx\b|pipeline|demand|go-to-market|pricing|product management/i,
    },
  ],

  // One signed-in Gartner client. `id` is what a CRM would match on; there is
  // no commerce here, so logging in fires the identity event (shown in the
  // inspector) without re-pricing anything.
  demoPersonas: [
    {
      id: 'alex.morgan@example.com',
      label: 'Alex Morgan · Gartner Client',
      note: 'CIO, global manufacturer · IT-leader profile',
      extra: { accountType: 'client', tier: 'executive', profile: 'it_leader' },
    },
  ],

  // --- Advanced, optional — only needed if aep-config's defaults don't fit ---

  // Window global name personalization.js/demo-panel.js set to the leading
  // audience, for on-page block JS to read before Adobe is live. Defaults to
  // `aepAudience`; override only if another module on this site already
  // reads a differently-named global (e.g. a shared p13n.js state helper).
  // audienceGlobal: 'aepAudience',

  // sessionStorage key overrides, only needed if another module on this site
  // already owns these names (e.g. a shared p13n.js) and must stay in sync.
  // Defaults shown:
  // storageKeys: {
  //   override: 'aep_audience_override',
  //   buyer: 'aep_demo_buyer',
  //   tally: 'aep_audience_signal',
  //   demoFlag: 'aep_demo',
  // },

  // Override which XDM eventType a signal source maps to (default: 'content'
  // → 'web.webpagedetails.pageViews', everything else → 'experience.chat.
  // interaction'). Only needed if a custom signal source (see
  // wireExtraSignals below) should map to something else, e.g. a commerce
  // add-to-cart signal:
  // eventTypeForSource: (source) => (source === 'commerce'
  //   ? 'commerce.productListAdds'
  //   : source === 'content' ? 'web.webpagedetails.pageViews' : 'experience.chat.interaction'),

  // Wire up additional signal sources beyond chat + page views — e.g. a
  // commerce store's cart/quote changes. Called once from initPersonalization
  // with `{ classify, recordSignal, track }` (all exported by
  // personalization.js). `recordSignal` is for the audience-tally bookkeeping
  // (cheap, always available); `track` is the generic, low-level sender —
  // reach for it directly whenever a new kind of event needs AEP's standard
  // XDM shape (e.g. Commerce's `productListItems`) rather than the generic
  // tenant `signal` object. This is also the pattern for tracking any FUTURE
  // event type nobody has thought of yet: call `track('some.eventType', {...})`
  // from wherever that interaction happens — no changes to personalization.js
  // ever required.
  //
  // Example, watching a commerce store module for new cart lines and sending
  // both a standards-based commerce event AND the generic audience signal.
  // CAVEAT that cost real debugging time: if the store's `subscribe()` does
  // NOT fire synchronously with the current state (check — many don't), seed
  // `counted` from a synchronous getter (e.g. `store.getQuote()`) up front,
  // not from "the first emission received". Otherwise the very first real
  // add-to-cart click on a fresh page load looks identical to a restored
  // cart and gets silently swallowed — exactly what happened here.

};
