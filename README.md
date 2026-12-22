# parametric-box-example-1

A spike: a parametric toolbox built with [rulecad](https://www.npmjs.com/package/@rulecad/cad).

![The toolbox, open](docs/box-open.png)

`projects/toolbox` holds a base, a hinged lid and a removable bin, and `assemblies/box.json` puts them together:
the lid on a revolute joint, three bins in the base, and each hinge pinned by an M3x20 button head screw and a nut.

```sh
npm install
npx cad check toolbox/box                 # fits, screws, both poses
npx cad check toolbox/box --sweep         # the lid through its whole swing
npx cad preview toolbox/box --pose open   # six views, in .preview/
npx cad list toolbox/box                  # screws, nuts, grams, print time
npx cad export toolbox/base               # a 3MF per part, in exports/ (also lid, bin)
```

Screw lengths are held to what is on the bench: `rules/m3.json`, `m4.json` and `m5.json` list only 8, 12, 16 and
20 mm, so a hinge that needs another length fails the check.

Not in the spike yet: a latch, a handle, and a way to say the bins are loose on purpose (the check warns that
nothing holds them). Sizes are changed in `objects/base.json`; the lid and bins read it.
