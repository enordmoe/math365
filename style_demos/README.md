# Slide style demos (Section 5.3)

Five look-and-feel options for the Math 365 Quarto revealjs slides, each built on a
copy of `Sec5p3_slides.qmd`. The original slides and `custom.scss` are unchanged.

| File | Style |
|---|---|
| `Sec5p3_A_scholar.qmd` + `A_scholar.scss` | Classic serif, ivory page, navy ink, thin orange accents |
| `Sec5p3_B_minimal.qmd` + `B_minimal.scss` | Modern sans (Inter), white space, one orange accent |
| `Sec5p3_C_blocks.qmd` + `C_blocks.scss` | Theorem blocks, in the spirit of the Metropolis Beamer theme |
| `Sec5p3_D_slate.qmd` + `D_slate.scss` | Dark slate background, serif headings, warm orange |
| `Sec5p3_E_margin.qmd` + `E_margin.scss` | Tufte-inspired: warm paper, serif, labels in a left margin |

Content differences from the original: emoji removed from headings, the barplot color
matches each palette, `footer`/`slide-number` set in YAML, `from: markdown+emoji` dropped.
Everything else is styling in the `.scss` file, so a chosen style can be applied to the
other decks by swapping the theme line and removing heading emoji.
