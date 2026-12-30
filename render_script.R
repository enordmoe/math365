# Render all Math 365 section slide decks in the new style
# Run from the math365 RStudio project (top-level folder)

for (pkg in c("quarto", "resampledata3")) {
  if (!requireNamespace(pkg, quietly = TRUE)) install.packages(pkg)
}

stopifnot("Open the math365 project first" = file.exists("math365.scss"))

decks <- list.files(pattern = "^Sec.*_slides\\.qmd$")
# To include the alternate versions too, use this line instead:
# decks <- list.files(pattern = "^Sec.*_slides.*\\.qmd$")

ok <- logical(length(decks))
for (i in seq_along(decks)) {
  message("\n[", i, "/", length(decks), "] ", decks[i])
  ok[i] <- tryCatch({
    quarto::quarto_render(decks[i])
    TRUE
  }, error = function(e) {
    message("FAILED: ", conditionMessage(e))
    FALSE
  })
}

message("\nRendered ", sum(ok), " of ", length(decks), " decks.")
if (any(!ok)) message("Failed: ", paste(decks[!ok], collapse = ", "))