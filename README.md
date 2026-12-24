# Snowman Snow for WhatsApp Web

A small winter game on top of WhatsApp Web, for desktop browsers on Windows, Linux and Mac. Snow piles up on the message box, and you turn it into snowmen, igloos and snowballs.

## Demo

https://github.com/user-attachments/assets/1eeeebca-0ab5-4d2d-9202-e3e58889dd19

**Best experienced with a mouse.** Rolling, aiming and right-click throwing are much easier than on a touchpad.

## Download

1. On this project's GitHub page, click the green **Code** button.
2. Click **Download ZIP**. If you were sent `whatsapp-snow.zip` instead, use that file.
3. Extract it: on Windows, right-click and choose **Extract All**. On Mac, double-click it. On Linux, right-click and choose **Extract Here**.
4. Keep the extracted folder somewhere permanent. The browser loads the extension from it, so don't move or delete it.

## Install and enable (Chrome and Brave)

1. Type `chrome://extensions` (Chrome) or `brave://extensions` (Brave) in the address bar and press Enter.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the folder that directly contains `manifest.json`. It may be one level inside the extracted folder.
5. Find **Snowman Snow for WhatsApp Web** in the list and check that its switch is on.
6. Open or refresh <https://web.whatsapp.com> and open a chat. Snow starts falling.

To turn it off, switch it off on the extensions page and refresh WhatsApp Web. To update, replace the files, click the reload icon on the extension and refresh WhatsApp Web.

### Other browsers

- **Edge, Opera, Vivaldi:** the same steps as Chrome, on the browser's extensions page.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and choose `manifest.json`. Firefox removes it when you restart.
- **Safari (Mac only):** needs Xcode. Run `xcrun safari-web-extension-converter /path/to/whatsapp-snow`, then build and run the project it creates and enable the extension in Safari settings.

Mobile browsers are not supported. On a Mac, Control-click also works as right-click.

## Controls

| Action | How |
|---|---|
| Make a ball | Press on the snow pile with the left button and drag |
| Move a ball | Drag it with the left button |
| Throw a ball | Hold the right button on a single ball, aim, release |
| Cancel a throw | Bring the pointer back onto the ball and release |
| Destroy | Left double-click, or two quick right-clicks |
| Hide or show | Alt + S (Option + S on Mac) |

## Rules

**Snow and balls.** The pile grows up to 24 px high. Balls can be up to 100 px across and burst if rolled bigger.

**Snowmen.** Two stacked balls get eyes that follow the cursor. Three get eyes, nose, hat and scarf. A fourth bursts the stack.

**Igloos.** Stack rows of 3-2-1 (120 px wide) or 4-3-2-1 (180 px wide). Keep spare balls from touching the base.

**Rolling.** Drag a snowman by its bottom ball to move the whole thing. Single balls can touch safely. A ball rolled into a snowman destroys both. A ball rolled into an igloo breaks, and the igloo stays. Lift a ball to carry it over things.

**Damage.** Igloos and 2-ball snowmen crack and break apart a little with each hit.

**Dropping.** Height is measured from the ball to what it lands on. A lifted ball dropped onto a 3-ball snowman from low down still counts as a fourth ball.

| Drop height | Onto a snowman or igloo | Onto a ball or empty spot |
|---|---|---|
| Under 100 px | Harmless (slides off an igloo) | Stays as it is |
| 100 to 250 px | 1 hit, the ball shatters | Ball flattens |
| Over 250 px | 2 hits, the ball shatters | Ball shatters |

Drops do not count towards Santa. Adding a third ball repairs a cracked 2-ball snowman.

**Throwing.** The ice-blue arc shows the path. The pointer's direction sets the angle and its distance sets the power. Smaller balls fly farther.

| Target | Hits to destroy |
|---|---|
| Single ball | 1 |
| 3-ball snowman | 1 |
| 2-ball snowman | 2 |
| Igloo | 4 |

**Throw damage.** A small, slow ball does half a hit. A big, fast ball does 2 hits. Other throws do 1 hit. The hit counts in the table above are in damage.

**Gentle rolling.** Only a fairly fast roll into a snowman destroys it.

**Polar bear.** The first damage to an igloo sends out a bear, which walks off the right of the screen in 6 seconds.

**Reindeer.** Every 5 minutes one walks in from the left. Touch it with the pointer to turn it round. It leaves if it reaches either edge.

**Tree.** Destroy a 2-ball snowman by dropping or rolling a ball into it, and a tree grows there. Remove it with a double-click or two quick right-clicks.

**Santa.** Destroy two 3-ball snowmen with two throws in a row, or drag one 3-ball snowman by its bottom ball into another. Santa crosses the screen for 3 seconds.

## Privacy

The extension runs only on `web.whatsapp.com`, asks for no special permissions, and has no code that sends or saves data. It locates the message box but does not read chats or typed text.

## Notes

- Progress is lost when the page is refreshed.
- This is an unofficial extension, not affiliated with WhatsApp.
- A WhatsApp Web layout change could stop the snow from finding the message box.

## Files

- `manifest.json`: extension settings
- `snow.js`: the whole game
