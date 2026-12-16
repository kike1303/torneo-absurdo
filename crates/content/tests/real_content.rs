//! 003 RF13: the real roster of `content/characters/` loads and validates against ruleset v1.
//!
//! A content change that breaks a character fails here, in `just check`, with the code and the
//! path of the problem.
use std::path::PathBuf;

use content::load_roster;
use engine::Ruleset;

/// At least 2 characters, so that there is a cross to fight. Phase B of 003 capped it at 4
/// (RF14); feature 025 grows it to every botarga (15), and the cap no longer applies.
const ROSTER_SIZE: std::ops::RangeFrom<usize> = 2..;

fn root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../content/characters")
}

#[test]
fn the_real_roster_loads_and_validates() {
    let ruleset = Ruleset::for_version(1).unwrap_or_else(|| panic!("ruleset v1"));
    let root = root();
    let roster = match load_roster(&root, &ruleset) {
        Ok(roster) => roster,
        Err(error) => panic!(
            "content.{} in {}: {error}",
            error.code(),
            root.join(error.path()).display()
        ),
    };
    assert!(
        ROSTER_SIZE.contains(&roster.len()),
        "{} character(s) in {}, expected {ROSTER_SIZE:?}",
        roster.len(),
        root.display()
    );
}
