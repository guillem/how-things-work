# Content and data licences

This repository holds three kinds of material, under different terms.

## 1. Code — MIT

Everything that is software (Svelte components, TypeScript models, scripts, tests, styles) is
under the MIT licence in [`LICENSE`](LICENSE).

## 2. Original explanatory content — CC BY 4.0

The original text and illustrations of the explainers — the narratives in `src/routes/*/steps.ts`,
the drawings the scenes produce, the catalogue in `docs/TOPICS.md` and the other documentation —
are licensed under the
[Creative Commons Attribution 4.0 International licence (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
Credit: "How Things Work, by Guillem Cantallops Ramis, https://guillem.github.io/how-things-work/".

## 3. Third-party material

The site hosts Inter from `@fontsource-variable/inter`. The [Inter Project Authors](https://rsms.me/inter/)
license the font under the [SIL Open Font License 1.1](static/inter-OFL.txt).

Datasets, structures, images and model weights or outputs from other people keep the terms their
owners set. See [`docs/DATA-SOURCES.md`](docs/DATA-SOURCES.md) for the source register,
verification dates and outstanding questions. Check the credits in the individual files
and lessons before reusing data.

Note in particular:

- **SmolLM2.** The short weight samples, model metadata and chat examples used in
  the local language-model lessons are credited in the [Apache 2.0 notice](static/smollm-notice.txt).
- **Non-commercial terms.** A few sources allow only non-commercial use (Red Eléctrica's data in
  power-grid, the [LibreTexts potentials](https://creativecommons.org/licenses/by-nc-sa/4.0/)
  in redox-batteries and Giunta's Bodenstein transcription in reaction-rates-equilibrium).
  Giunta's permission is for non-commercial education. The LibreTexts selection also has
  a share-alike condition.
- **Share-alike terms.** The Gaia sample and element-origin shares in stars retain their
  respective CC BY-SA licences. The CO₂ concentrations and emissions adapted from
  [RCMIP v5.1.0](https://doi.org/10.5281/zenodo.4589726) in greenhouse-effect remain under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The same licence
  covers the International Commission on Illumination (CIE) data in vision-color
  and stars.
  [The lesson tables](src/routes/vision-color/cone-data.ts) select 390–780 nm from
  [CIE 170-2:2015](https://doi.org/10.25039/CIE.DS.548rw69q), convert XYZ to LMS
  and round to six significant figures. [The test samples](e2e/vision-color-model.e2e.ts)
  come from [CIE 170-1:2006](https://doi.org/10.25039/CIE.DS.tijidesg).
- **Unconfirmed licences.** Some sources state no licence; they are marked "Unconfirmed" in
  `docs/DATA-SOURCES.md` and used for education with full attribution.
