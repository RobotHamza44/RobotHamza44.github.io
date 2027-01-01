# robothamza44.github.io

The source of my portfolio site: <https://robothamza44.github.io>

RobotHamza, the pixel robot on the page, is put together from my projects. His chest screen shows a signal for whatever you're reading, his guitar shoots circuit parts at anything you click, and clicking a part of him takes you to the project it came from. The text breaks when it gets shot, and grows back. My name and the project titles turn into block letters instead, and stay that way.

There is no build step. To run it, start `python3 -m http.server` in this folder and open <http://localhost:8000>.

| File | What it does |
| --- | --- |
| `index.html` | All the words. Each project is a `<main class="project">` with its own address, such as `#game-boy` |
| `style.css` | Colours, sizes and the phone layout |
| `main.js` | What RobotHamza looks at, says and shoots, and which page is open |
| `robot.js` | RobotHamza himself: body, guitar arm, aiming and firing |
| `components.js` | The circuit parts his guitar shoots, and how they bounce down the page |
| `poses.js` | What he does for each project |
| `signals.js` | What his chest screen shows. These are drawings of the idea, except the motor, which uses the voltages we measured |
| `blocks.js` | The block letters |
| `parts/` | His pictures |
| `demos/` | Snake and the digit reader, running on the [LIGHTNING-V](https://github.com/RobotHamza44/LIGHTNING-V) design |
| `fonts/` | Archivo and Press Start 2P, both under the SIL Open Font License |

## Credits

[Claude](https://claude.com), Anthropic's AI, wrote the code for this site.
