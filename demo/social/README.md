# Social mockups

Pictures and GIFs for sharing PleasantHint, in the site's fonts and colors. They use the real loaders and the landing page's robot.

| File                    | Size        | Shows                                                       |
| ----------------------- | ----------- | ----------------------------------------------------------- |
| `og-headline.png`       | 1200 × 630  | The landing page's headline over the robot                  |
| `og-versus.png`         | 1200 × 630  | A spinner beside PleasantHint                               |
| `og-loaders.png`        | 1200 × 630  | All twelve loaders, on green                                |
| `og-code.png`           | 1200 × 630  | The robot holding one line of code                          |
| `social-answer.gif`     | 1200 × 675  | The robot answers a question, from thinking to done. 11 s   |
| `social-comparison.gif` | 1080 × 1080 | A spinner and PleasantHint through the same answer. 12 s    |
| `social-wall.gif`       | 1080 × 1080 | All twelve loaders moving on the robot's screen. 8 s        |
| `social-reel.mp4`       | 1080 × 1920 | The answer again, laid out for Reels and Stories. 11 s      |

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/social/make.mjs
```

It needs ffmpeg. Each GIF also gets an MP4 with the same name, at 30 frames a second and without sound, for places that don't take GIFs, such as Instagram. `social-answer.mp4` is 1920 × 1080 and `social-reel.mp4` 1080 × 1920; the others are the GIF's size. Add `--mp4` to make only those. Add names, such as `wall code`, to make only those. Words are in `index.html`, looks in `social.css` and timing in `social.ts`. The script stops if a font is missing or a GIF doesn't loop.

In the comparison, both sides get the question, the first word and the last word at the same moments. Keep it that way, so it stays fair.

The headline picture is the one shown when a link to the site is shared (`og:image`), so the script also saves it as `site/public/og.png`. If it changes, update its description in `site/src/data/social.mjs`.
