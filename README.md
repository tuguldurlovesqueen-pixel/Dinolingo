# Dinolingo

**Statistics and research methods for psychology students, taught in Mongolian.**

[Try Dinolingo](https://dinolingo.vercel.app/) · [Report a lesson error](https://github.com/tuguldurlovesqueen-pixel/Dinolingo/issues/new?template=lesson.md) · [Contribute](CONTRIBUTING.md)

Сэтгэл судлалын судалгаанд ямар хувьсагчийг хэмжих вэ? Ямар үед хоёр бүлгийг харьцуулах вэ? Dinolingo дээр богино дасгал ажиллаж, хариултын тайлбарыг уншиж, мэдэхгүй нэр томьёогоо хичээл дотроосоо харж болно.

<img align="right" src="docs/images/exercise.webp" width="218" alt="A Mongolian multiple-select psychology exercise with glossary links in dark mode">

## Try a lesson

Choose **Зочноор үргэлжлүүлэх** (Continue as guest) to start without a Google account. Guest progress stays in the current browser. Choose Google sign-in for cross-device progress.

Open the first section and work through a lesson. Tap an underlined term for its definition. After checking your answer, read the explanation and revisit missed questions in **Алдаагаа давтах**.

### A question from Section 1

**Хамаарах хувьсагч гэж юу вэ?**  
What is a dependent variable?

- A. Хэмжиж бүртгэх үр дүн
- B. Хэрэглэхгүй өгөгдөл
- C. Судлаачийн зориудаар өөрчилсөн нөхцөл
- D. Зөвхөн судалгааны нэр

<details>
<summary>Check your answer · Хариултаа шалгах</summary>

**A. Хэмжиж бүртгэх үр дүн** — the outcome you measure.

If a researcher changes study time and records how many words students recall, the number of words recalled is the dependent variable.

Source exercise: <code>S1-Q059</code>.
</details>

<br clear="right">

## Curriculum

The December 18, 2026 curriculum snapshot contains **2,450 distinct exercise IDs across 16 sections**. Sections 1–15 contain 150 each, and Section 16 contains 200. The count measures exercise records. It does not establish that every prompt is unique or independently validated.

Run `python3 tools/check_curriculum.py` from the repository root to count the current version and check for duplicate IDs.

<details>
<summary>Desktop sign-in screen</summary>

![Dinolingo desktop sign-in with Google and guest options](docs/images/welcome.webp)

</details>

Screenshots show development builds from December 2026. The deployed interface may differ.

## Local preview

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/tuguldurlovesqueen-pixel/Dinolingo.git
cd Dinolingo
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/) in a fresh browser profile and choose guest mode. This server serves static files only. It does not run the Vercel API routes. Google sign-in and cloud data depend on Firebase configuration. For the weekly competition, see [leaderboard setup](LEADERBOARD.md).

## Help improve a lesson

A useful report identifies the question, explains the ambiguity and suggests a correction in Mongolian. Include a textbook section or other reference when the answer key is disputed. See the [contribution guide](CONTRIBUTING.md) for examples and testing steps.
