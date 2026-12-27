# Snowman Snow for WhatsApp Web

A small winter game on top of WhatsApp Web, for desktop browsers on Windows, Linux and Mac. Snow piles up on the message box, and you turn it into snowmen, igloos and snowballs. A reindeer, a polar bear, Santa and Christmas trees can appear too.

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
| Flick a ball | Lift it with the left button and let go while moving fast |
| Pack a ball | Hold still on the pile for a second before rolling |
| Cancel a throw | Bring the pointer back onto the ball and release |
| Destroy a ball, snowman, igloo or tree | Left double-click, or two quick right-clicks |
| Hide or show | Alt + S (Option + S on Mac) |

## Rules

**Snow and balls.** The pile grows up to 24 px high. Balls can be up to 100 px across. Hold still on the pile for a second before rolling to pack a ball, which makes it 1.5 times heavier.

**Snowmen.** Two stacked balls get eyes that follow the cursor. Three get a face, hat, scarf and arms. A fourth bursts the stack.

**Igloos.** Stack rows of 3-2-1 or 4-3-2-1.

**Damage by weight.** Weight grows with the cube of a ball's size. A ball that weighs half as much as a snowman destroys it in one hit, and lighter balls add up. A 3-ball igloo base takes about 10 hits from a 40 px ball, 3 from 60 px or 1 from 100 px. A 4-base igloo takes about 17, 5 or 2. Damage shows in stages at 25, 50 and 75 percent. A single loose ball breaks from any hit.

**Dropping.** Under 100 px is harmless. From 100 to 250 px it damages by weight, and over 250 px does double. Onto a ball or empty spot, a medium drop flattens it and a high drop shatters it.

**Rolling.** A fairly fast roll into a snowman or igloo breaks the ball and damages the target. A slow roll does no damage to a snowman, and into an igloo only breaks the ball.

**Throwing.** Smaller balls fly farther. A third ball added to a cracked 2-ball snowman repairs it.

**Melting.** Things left alone start to melt after 5 minutes and are gone at 15. Moving them restarts the timer.

**Tree.** Finish off a 2-ball snowman with a drop or roll and a tree grows there.

**Santa.** Destroy two 3-ball snowmen with two throws in a row, or drag one 3-ball snowman by its bottom ball into another.

**Visitors.** A reindeer comes every 5 minutes and turns round when your pointer touches it. The first damage to an igloo sends out a polar bear.

## Privacy

The extension runs only on `web.whatsapp.com`, asks for no special permissions, and has no code that sends or saves data. It locates the message box but does not read chats or typed text.

## Notes

- Progress is lost when the page is refreshed.
- This is an unofficial extension, not affiliated with WhatsApp.
- A WhatsApp Web layout change could stop the snow from finding the message box.

## Files

- `manifest.json`: extension settings
- `snow.js`: the whole game
- `icons/`: the logo
