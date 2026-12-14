# GPT-6.3 Astra and the five-minute cut

**[Open the interactive edit room](https://az9713.github.io/gpt-6.3-astra-video-editing/)** · [How the footage was selected](https://az9713.github.io/gpt-6.3-astra-video-editing/selection.html) · [Evaluation](https://az9713.github.io/gpt-6.3-astra-video-editing/review.html) · [Project files](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html)

What should survive when an 18-minute documentary has to fit into five minutes? GPT-6.3 Astra proposed an edit of Turing’s film about Erik and Martin Demaine. The finished cut follows a puzzle-making family from a converted school bus to a joint research career at MIT.

*Click the screenshot to explore the edit scene by scene.*

[![Open the interactive edit room showing Astra’s first scene and the original and edited timelines](assets/edit-room.png)](https://az9713.github.io/gpt-6.3-astra-video-editing/)

| Source | Final runtime | Spoken passages | End credits | Reduction |
| --- | --- | --- | --- | --- |
| 18:34 | 05:00 | 14 totaling 04:54.25 | 5.75 seconds | 73.1% |

## Try three decisions

1. **[Move the interview](https://az9713.github.io/gpt-6.3-astra-video-editing/index.html#keep-12).** Martin describes the two MIT job offers at 01:34 in the source. The cut moves that moment to 03:42, after the viewer has seen the pair solve a problem together.
2. **[Keep the puzzle](https://az9713.github.io/gpt-6.3-astra-video-editing/index.html#keep-10).** How much can one straight cut accomplish? Compare [the answer](https://az9713.github.io/gpt-6.3-astra-video-editing/index.html#keep-11) with the [original illustration added to the edit](https://az9713.github.io/gpt-6.3-astra-video-editing/selection.html#diagram).
3. **[Question the omission](https://az9713.github.io/gpt-6.3-astra-video-editing/index.html#omit-16).** The cut drops a result about infinitely many creases. [Try to find 58 seconds](https://az9713.github.io/gpt-6.3-astra-video-editing/review.html#budget) to put it back.

Choose **Play scene** to watch one original YouTube excerpt, then **Next scene** to inspect the next decision. **Watch original film** opens Turing’s full 18:34 documentary in the player. The five-minute edit is presented as an interactive timeline, with each scene available separately. Preview times are approximate.

## Explore on GitHub Pages

| Artifact | What you can inspect |
| --- | --- |
| [Interactive timeline](https://az9713.github.io/gpt-6.3-astra-video-editing/index.html#list) | All 14 selected passages and 19 omitted sections, with source and edit timing |
| [Selection guide](https://az9713.github.io/gpt-6.3-astra-video-editing/selection.html) | Retention criteria, evidence, examples, changes between passes and exact cut boundaries |
| [Editorial evaluation](https://az9713.github.io/gpt-6.3-astra-video-editing/review.html) | Mathematical precision, narrative continuity, limitations and an interactive running-time exercise |
| [Initial proposal](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#draft) · [Final edit list](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#final) · [Decision notes](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#decisions) | Numeric records and retrospective explanations |
| [Fold-and-cut diagram](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#fold) · [Paper crane](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#crane) | Original artwork for the edit and website |
| [Rebuild instructions](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#pipeline) | Local requirements, command sequence and verification |
| [Timing](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#timeline) · [Alignment](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#sync) · [Captions](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#subs) | How speech, chapter and caption boundaries are handled |
| [Sound](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#audio) · [Graphics](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#graphics) · [Rendering](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#render) · [Checks](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#verify) | Read each Python script in the browser |

The first proposal contained 13 excerpts. A finishing pass adjusted the selection, order, sound and picture. The notes interpret those choices after the edit. This is a demonstration on one film with no blind comparison against human editors.

The public site uses YouTube’s embedded player. The five-minute MP4, source media, transcripts, subtitles and extracted video frames remain outside this repository. The local render also includes audio adjustments, separate picture edits and credits that a YouTube preview cannot reproduce.

## Explore the other three pages

*Click a screenshot to open the corresponding page.*

### How it was cut

[![Open the selection guide to see how Astra chose and reordered scenes](assets/selection.png)](https://az9713.github.io/gpt-6.3-astra-video-editing/selection.html)

### Evaluation

[![Open the editorial evaluation and judge which mathematics belonged in the cut](assets/review.png)](https://az9713.github.io/gpt-6.3-astra-video-editing/review.html)

### Project files

[![Open the project file viewer to inspect the edit lists, scripts and artwork](assets/files.png)](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html)

## Attribution

- **[Creator Magic — GPT-6.3 Astra Persistent Mode: I Ran It Overnight](https://www.youtube.com/watch?v=SRUtyfs-cD8&t=2s)** inspired the experiment.
- **[Turing — From Child Prodigy to Starting An Entirely New Field of Mathematics](https://www.youtube.com/watch?v=KO5hmXEx48I&t=28s)** is the original 18:34 documentary and the source of every playable passage. The same video ID, `KO5hmXEx48I`, also appeared under *Incredible Story of How a Single Dad Raised A Prodigy on Roads of America*.

The links preserve the starting positions in the original brief. All edit times are relative to the beginning of Turing’s film. The original audiovisual material belongs to its respective rights holders. [Research sources and playback details](https://az9713.github.io/gpt-6.3-astra-video-editing/files.html#sources).

## Local preview

With Python installed, run `python -m http.server 8000 --bind 127.0.0.1` in this repository and open [the local site](http://127.0.0.1:8000/). The site uses plain HTML, CSS, JavaScript and JSON. No build step or API key is required.
