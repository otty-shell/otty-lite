# Lite Kit

React copies of the `otty-ui-kit` components (otty `crates/ui/kit`), one file
per Rust component, with the same names, sizes, colors and states as the Rust
ones. Each component's doc comment and CSS block (`kit.css`) name the `.rs`
file and the constants they copy. Lite draws one frame: states the Rust widget
gets from the pointer or the keyboard (`hovered`, `open`, `focused`, …) are
props.

`OttyWindow` and `TitleBar` copy the app's window frame
(`crates/app/otty/src/view.rs`, `frame/`), the frame every screen sits in.

Screens built from these parts (a mode's pages, dialogs, sample data) are not
part of the kit: they live in the project that shows them.

When otty's kit changes, compare each changed `.rs` file with its copy here
and run `npm run generate` for the tokens and icons. A new component also
gets an item in the gallery (`gallery/sections`, `npm run gallery`), next to
the Rust gallery (`cargo run -p otty-ui-kit --example gallery`).
