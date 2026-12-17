# SPUD OFF! character art

All six customer portraits were created for this game with built-in ImageGen. The game uses transparent, indexed PNGs in `public/cast/`.

| Asset | Character | Pixels |
| --- | --- | --- |
| `gaz.png` | Big Gaz | 512 × 504 |
| `pam.png` | Pam | 512 × 504 |
| `tyler.png` | Tyler | 512 × 504 |
| `sharon.png` | Sharon | 512 × 513 |
| `nigel.png` | Nigel | 512 × 513 |
| `keith.png` | Keith | 512 × 513 |

## Animation

The custom PixiJS rigs in `src/cast.ts` assemble separate torso, head, brow, eyelid, mouth and hand layers at load time. Each character has its own joint positions and expression timing. Pointer coordinates guide the gaze. The audio level drives the talking poses and Keith’s lower beak. Reaction cues trigger gestures, splashes, nods and recoil. The reduced-motion setting suppresses large gestures and shake.

The runtime assumes the pixel coordinates above. If replacing a portrait with new artwork, update the corresponding joint and face paths in `poses`.

## Character sheet prompt

```text
Use case: stylized-concept
Asset type: transparent character sprite sheet, 1536 x 1024, landscape.
Primary request: Six gorgeously inked, exuberantly caricatured characters for an original British High Street takeaway video game. One image, transparent background. EXACTLY 3 equal columns x 2 equal rows, each character fits within an invisible 512x512 square with 24px clear margin. None overlap! All centered inside their cells. Trim every portrait at mid torso. No scene, text, visible cell borders, backdrop, shadow, labels, watermarks or stickers. 
Style: contemporary premium cartoon, confident chunky dark aubergine lineart, crisp flat cel shading, bold lively silhouettes, warm sunny highlights, shapes readable small. Charming, unabashedly funny, richly coloured. Huge heads occupying two thirds of each portrait, expressive eyebrows clearly above eyes, big white oval eyes with large dark pupils looking towards viewer, simple small CLOSED mouth on unobscured face, expressive and cheeky. Both shoulders visible, arms down, no hands or props in front of mouths, all facing us at nearly front angle. Different distinctive shapes and personalities. 
Top left: Gaz, an adorably burly building worker with a bright yellow hardhat, stubble, round ruddy nose, orange high-vis vest with stripes over navy t-shirt. Cocky smile. 
Top centre: Pam, feisty elderly lady with enormous curly silver hair in a bun, bright red cat eye reading glasses, pearl earrings and purple floral blouse with teal cardigan.
Top right: Tyler, clean shaven dark skinned handsome young adult gym bro, confident eyebrow notch, black high-top fade haircut, huge muscular arms, bright teal sports vest and orange sport headphones around neck.
Bottom left: Sharon, exasperated thirtysomething mum, auburn hair in very high ponytail with hot pink scrunchie, freckles, gold hoop earrings and coral pink leopard print top.
Bottom centre: Nigel, posh slim older food snob, long pointy nose, tiny pencil moustache, swept back black hair with silver sideburns, bow tie and green tweed suit. Raises one eyebrow.
Bottom right: Keith, a chunky, greedy white and pearl grey seagull with a massive orange beak pointing towards right, beady determined eyes, wearing a tiny little navy flat cap and red gingham neckerchief.
Fully isolated against genuine transparency, six separate cutouts with clean air all around. Leave an empty gutter between each column and row.
```

## Tyler refinement prompt

The initial portrait had an unwanted sports mark. For the shipping art, the isolated Tyler portrait was passed back through built-in ImageGen with this prompt.

```text
Remove all brand logos and writing from his vest, leaving a plain flat-coloured teal tank with the existing white collar trim. Keep all other details of this original character exactly the same including his expression and proportions, unaltered. Transparent background with alpha. Entire head and shoulders in frame.
```

