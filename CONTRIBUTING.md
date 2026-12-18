# Contributing to Dinolingo

Reports in Mongolian or English are welcome. Start with a [lesson correction](https://github.com/tuguldurlovesqueen-pixel/Dinolingo/issues/new?template=lesson.md) or [software bug](https://github.com/tuguldurlovesqueen-pixel/Dinolingo/issues/new?template=bug.md).

## Lesson review

Include the section, lesson and first line of the prompt. Add the exercise ID if known. Explain which answer the app accepts and why another answer may also be defensible. Suggest wording a first-year psychology student could understand.

For example, if a question asks which variable is measured, specify what the researcher changes and what they record. Check that only one option fits when the exercise expects one answer.

## Testing a proposed change

1. Keep changes focused on one issue. Preserve exercise IDs when correcting wording.
2. Run the local preview in the README and use a fresh guest profile.
3. Test one correct and one incorrect answer. Check the explanation and linked definitions, then reload and verify progress.
4. Check narrow and wide screens, light and dark themes. Run `python3 tools/check_curriculum.py` after curriculum edits.
5. In the pull request, describe the change and list the checks actually performed. Mention any cloud features you could not test.

Keep account details, learner records, tokens, private keys and production data out of issues and screenshots. Report sensitive problems privately to the maintainer.
