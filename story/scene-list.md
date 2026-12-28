# The story as levels

Aranya Kanda 17-31, beat by beat, mapped to what the game builds and what it does not. Citations
are sarga and verse in the vulgate numbering (the one valmikiramayan.net uses); `dossier.md` has
the sourcing and the places the translations disagree.

Ten scenes. Three are built as they stand, three are built as a single phase each and want staging,
and four do not exist yet.

| # | Scene | Sarga | Status in the build |
| --- | --- | --- | --- |
| 0 | The hermitage | 3-17, 3-18 | not built |
| 1 | The fourteen | 3-19, 3-20 | not built |
| 2 | The omens and the march | 3-22, 3-23 | not built |
| 3 | The cave | 3-24 | not built |
| 4 | First contact | 3-25 | built: phases 1-2 |
| 5 | Dushana | 3-25, 3-26 | built as a boss, wants staging |
| 6 | The commanders and the captains | 3-26 | partly built: phase 4 |
| 7 | Trishira | 3-27 | built as a boss, wants staging |
| 8 | Khara | 3-28 to 3-30 | built as a boss, wants staging |
| 9 | The arrow to Lanka | 3-31 | not built |

---

## 0. The hermitage (3-17, 3-18) — not built

Shurpanakha sees Rama at the hermitage in Panchavati and wants him. He refuses; he jokes that
Lakshmana is the better match; she turns on Sita; Lakshmana mutilates her and she runs off.

Not combat, and that is the point: it is the only scene Shurpanakha appears in, and without it the
player never learns why fourteen thousand rakshasas are coming. A short dialogue scene with one
violent beat and one exit.

Needs: Shurpanakha (no sheet exists), the hermitage (no sheet exists), Rama, Lakshmana and Sita
face sheets.

## 1. The fourteen (3-19, 3-20) — not built

Khara's first embassy: fourteen demons sent to deal with one man. Rama breaks fourteen thrown
lances with fourteen arrows, then kills each demon with an iron bolt, one per chest (3-20-17b to
3-20-22a).

This is the tutorial, and the text writes it as one: exact counter, one arrow per weapon, one
arrow per demon. It teaches the bow before the horde arrives.

Needs: rakshasa soldier sheets, `arrow-types`, `quiver-and-arrows`.

## 2. The omens and the march (3-22, 3-23) — not built

Eighteen verses of bad signs before a shot is fired: a cloud the colour of a donkey raining
blood, horses stumbling on a flower-strewn road, a black corona round the sun, an eagle on the
flag finial, jackals howling fire (3-23-1 to 3-23-16a). Khara reads them and goes anyway, because
of vanity: his left shoulder twitches, his voice quavers, his eyes water, and he does not turn
back (3-23-16b to 3-23-18a). Above, the gods gather to watch and expect Rama to lose (3-24-19 to
3-24-23).

An opening sequence of twenty seconds, not a level: the army coming out of the gate, the omens
over the top of it, and the count appearing for the first time. It is also where the command layer
can be introduced: twelve named captains (3-23-31) and four commanders behind Dushana (3-23-33).

Needs: `janasthana-battlefield`, `khara-chariot`, the soldier and commander sheets.

## 3. The cave (3-24) — not built

Rama reads the same omens, sees his own right arm throbbing, and sends Lakshmana away with Sita
into a mountain cave rather than let him fight: "I long to eliminate all of the nightwalkers,
personally" (3-24-12 to 3-24-14). Lakshmana obeys without a word (3-24-15). Rama puts on his
armour and stands with the bow strung (3-24-16 to 3-24-18).

The only scene where Sita and Lakshmana exist, and the reason Rama is alone for the next eight
levels. A non-combat interlude of a minute: walk to the cave, leave them, walk back, string the
bow. Skipping it is why the current build starts with a fight and no stakes.

Needs: `mountain-cave`, Sita and Lakshmana sheets.

## 4. First contact (3-25) — built: phases 1 and 2

The horde hits. Rama draws "to a full circularity", string to the ear, and answers volume with
volume: arrows in hundreds, then thousands (3-25-16b to 3-25-22). Then the moment the whole battle
turns: surrounded on every side, he fires the **gandharva astra**, the only named missile in the
fight, once (3-25-35b to 3-25-40).

The build runs this as phases 1 and 2: 1,500 then 1,500, spawn rate 22 then 27.

To build: the surrounded beat as a scripted trigger. When the ring closes and health is low, the
gandharva astra becomes available once, clears the field, and the phase turns. Right now the three
astras are Agni, Vayu and Varuna, which are later tradition, and the one missile Valmiki actually
names is missing.

## 5. Dushana (3-25, 3-26) — built as a boss, wants staging

Dushana commits 5,000 in one push (3-26-1) and is killed with 5,000 arrows (3-26-20b to
3-26-23a). His death is the template for every named kill in the book, in order: crescent-barbed
arrow for the bow, four arrows for four horses, one for the charioteer's head, three in the chest,
then two for both arms, the arms last because that is when he commits to the mace (3-26-7b to
3-26-13).

The build gives him a 70 hp boss in phase 3. To build: the kill as a sequence, platform first,
driver second, man third, arms last, with the player's shots choosing the target.

## 6. The commanders and the captains (3-26) — partly built: phase 4

Three named commanders die in a row: Mahakapala beheaded, Sthulaksha shot through the bulging
eyes, Pramathi under "incalculable spates of arrows" (3-26-20b to 3-26-23a). Then the twelve
captains and the rest, at a stated exchange rate rather than as a feat of skill: a hundred arrows
for a hundred demons, a thousand for a thousand (3-26-29 to 3-26-31). The sarga ends by confirming
the fourteen thousand dead (3-26-35).

The build spawns twelve generic captains in phase 4. To build: the three commanders as distinct
named enemies with their own death conditions, then the captains as a semicircle around Khara as
the text arranges them (3-23-31).

## 7. Trishira (3-27) — built as a boss, wants staging

Trishira has to argue his way in front of Khara, who is holding back by rank (3-27-1 to 3-27-6).
The kill repeats Dushana's pattern with a head for each head: fourteen arrows to the chest, four
for the horses, eight for the charioteer, one for the flag, three for the three heads (3-27-13 to
3-27-18a).

The build gives him a 90 hp boss in phase 5. To build: three heads that have to be taken
separately, and the flag as a target before the heads.

## 8. Khara (3-28 to 3-30) — built as a boss, wants staging

Two phases, and the dossier is blunt that he is a staged fight, not a health bar.

- **Phase one.** Khara breaks Rama's bow-grip and destroys his armour. Rama strings the Vaishnava
  bow Agastya gave him and takes the chariot apart piece by piece: flagstaff, hands, chest,
  thirteen iron arrows into the chariot (3-28-20 to 3-28-31).
- **Phase two.** The mace smashed in mid-air, the saala tree shredded in flight, a thousand arrows
  into his body, and then the one arrow the text singles out, "like another staff of Brahma",
  given by Indra through Agastya (3-29-27, 3-29-28, 3-30-19, 3-30-20, 3-30-24 to 3-30-26).
- **The dialogue comes after the chariot is gone, not before** (3-29, 3-30). A pre-fight cutscene
  is an invention.
- **Then he gets up with a mace.** Death is not one hit.

The build gives him a 240 hp boss in phase 6. To build: the armour-destruction beat as a mid-fight
change of weapon, the chariot as a destructible target, the tree as a thrown object to shoot, and
the last arrow as a one-shot the player has to earn.

## 9. The arrow to Lanka (3-31) — not built

Akampana is the one who gets away, and he tells Ravana that Janasthana is gone and Khara is dead
(3-31-1, 3-31-2). Ravana blusters; Akampana tells him the truth the whole epic turns on, that Rama
cannot be beaten in war but can be broken through Sita (3-31-23 to 3-31-31). Ravana agrees on the
spot. Mareecha tells him exactly what he is doing and begs him to go home (3-31-44, 3-31-49).

An epilogue of two minutes, not a level: the field after the fight, one rakshasa running, and the
conversation in Lanka. It is the hook for the next chapter, and it costs almost nothing to build.

Needs: `janasthana-battlefield`, Akampana and Ravana (no sheets exist), a Lanka interior (none).

---

## The numbers the text fixes

Worth keeping in the build, because they are the reason it feels the way it does:

- **14** demons in the first embassy (3-19-21).
- **14,000** in the army (3-22-8), and 14,000 confirmed killed (3-26-35, 3-30-31).
- **5,000** committed under Dushana in one push (3-26-1), killed with 5,000 arrows (3-26-20b).
- **About 72 minutes** for the whole battle: *artha adhika muhurtena*, a muhurta and a half, a
  muhurta being 48 minutes (3-30-30b, 3-30-31). Griffith's "three short hours" is loose here.
- **One player character, on foot, alone.** No ally, no mount, no chariot, no trick.
- **A hundred kills a minute** is the floor the text implies; below that the fight stops reading as
  fourteen thousand.

## What a new level needs

1. The beat and its citation, from `dossier.md`, not from a retelling.
2. The art: which sheets exist, which are missing (Shurpanakha, Akampana, Ravana and the hermitage
   are the four gaps).
3. The mechanic, if it is new, in `engine.js` and nowhere else.
4. A fail state and a way through, so it is a level and not a cutscene.
