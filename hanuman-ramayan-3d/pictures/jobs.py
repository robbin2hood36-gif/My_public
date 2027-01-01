import json
S='/tmp/claude-0/s/267659148811/scratchpad/'
A="Cinematic 3D animated feature film still, soft painterly shading, highly detailed, respectful devotional art. "
H="Lord Hanuman, noble divine vanara hero with a gentle monkey face, smooth warm peach muzzle, small broad monkey nose, wide soft closed-mouth smile, thick golden brown fur on the cheeks and temples, round monkey ears, short cream chin fur, large clear amber brown eyes with natural fine brown eyelashes, no kohl, no eyeliner, soft brown eyebrows, white U shaped tilak with a red line on the forehead, tall ornate engraved gold crown with ruby and emerald gems and pearls, long dark hair, gold earrings, "
H0="Lord Hanuman, noble divine vanara hero, gentle warm smile, symmetrical face, large clear amber eyes with natural fine brown eyelashes, no kohl, no eyeliner, soft golden brown fur framing a smooth peach face, short cream beard, white and red tilak on forehead, tall ornate engraved gold crown with ruby and emerald gems and pearls, gold earrings, wide gold necklace, long dark hair, "
V="Maharishi Valmiki, wise elderly Indian sage, warm brown skin with soft wrinkles, kind eyes, long flowing white beard and moustache, white hair tied in a topknot, yellow tilak with red dot, rudraksha bead necklace, saffron cloth over one shoulder, "
M="snowy Himalayan mountains, blue sky, soft white clouds, falling snow"
O="glowing golden and violet sunset clouds over a calm ocean"
T="large carved pale violet stone tablet with glowing golden engraved border"
B="very short sleek velvety golden brown fur of one even colour, muscles clearly visible, cream chest, symmetrical strong body, one wide gold necklace, pearl strings, matching gold armlets and bracelets on both arms, gold belt, maroon dhoti with small gold motifs, teal sash, "
J=[
('ram',.4,A+H+"both palms pressed together in namaste at the chest, full forearms, "+B+"furry tail behind, "+O+", floating golden sparks"),
('smile',.45,A+H+"portrait, wide gold necklace, soft warm window light, gentle rim light, shallow depth of field, pale violet stone wall behind with softly glowing golden carving"),
('hookFace',.45,A+H0+"portrait facing the camera, calm and noble, wide gold necklace with leaf pendants, hair moving in the wind, "+O+", shallow depth of field"),
('devote',.45,A+H0+"side profile looking up with devotion, wide gold necklace, warm golden light on the face, soft blue sky and snowy trees blurred behind"),
('grief',.45,A+"close portrait of "+V+"kind sorrowful wet eyes, snowy Himalayan mountains softly blurred behind, soft daylight"),
('sage',.42,A+V+"standing and holding a tall wooden walking staff in one hand, rudraksha armlets and bracelets, long saffron dhoti, "+M),
('book',.42,A+V+"looking down with love at a thick ancient palm leaf manuscript bundle held in both hands, rudraksha armlets and bracelets, saffron dhoti, "+M),
('honour',.40,A+"Two figures facing each other on a rock by the sea. On the left "+H+"bowing his head with palms joined in namaste, "+B+"on the right "+V+"raising one hand in blessing, saffron dhoti, "+O),
('steps',.42,A+"Low view of a sage walking in snow, only the lower body visible, saffron dhoti with red border, bare feet, wooden walking staff, saffron flag, "+T+", brass oil lamp and marigold flowers, "+M),
('finger',.42,A+"Close view of the strong hand of Lord Hanuman with short golden brown fur, one pointing finger writing glowing golden light on a pale violet stone wall, five natural fingers, full forearm, engraved gold bracelet and bangles, golden sparks"),
('write',.38,A+"View from behind of Lord Hanuman with long dark hair and gold crown, golden brown fur, furry tail, maroon dhoti, teal sash, writing with his finger on a huge pale violet stone wall with glowing golden letters, soft shadow on the wall"),
('reveal',.36,A+"View from behind of Lord Hanuman with gold crown, long dark hair, golden brown fur, furry tail, maroon dhoti, standing before a huge "+T+", brass oil lamps, marigold flowers, snow, warm glow"),
('title',.36,A+"Vast "+M+", a huge "+T+" standing in the snow, tiny Lord Hanuman writing at its base, saffron flags, pine trees, brass oil lamp"),
('hook',.36,A+H+"flying above the sea and holding a huge "+T+" up on one open palm, "+B+O),
('lift',.36,A+H+"standing in snow and holding a huge "+T+" up on one open palm, "+B+"saffron flags, snowy rocks, "+M),
('fly',.38,A+H+"flying through clouds, holding a huge "+T+" up on one open palm, "+B+"snowy peaks, blue and violet sky, soft clouds"),
('cast',.36,A+H+"hovering above the sea, holding a huge "+T+" on one open palm, long furry tail, "+B+"big teal waves with golden reflections, "+O),
('sink',.34,A+"A large carved dark blue stone tablet with glowing golden engraved border sinking in clear deep teal water, sun rays from above, many small bubbles"),
]
SM={'smile','hookFace','devote','grief','finger','steps','sink'}
json.dump([dict(out=n,src=n,st=s,p=p,size=[432,768] if n in ('hookFace','devote') else [480,848] if n in SM else [576,1024],n=8 if n in ('hookFace','devote') else 10) for n,s,p in J],open(S+'jobs.json','w'))
