# Changelog

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and semantic versioning.

## [1.0.1] - 2026-12-21

### Fixed

- Removed a redundant escape in the Shenzhou name check and declared CommonJS in package.json. Station matching and display behaviour are unchanged.

## [1.0.0] - 2026-12-19

First public release of MMM-SpacePopulation.

### Added

- Total population in space and a breakdown by station, with configurable spacecraft mappings.
- Rotating crew pages with local country flags, agencies, spacecraft and completed days since launch.
- Configurable title, width, page size, refresh and rotation intervals, and optional time of the last successful update.
- Automatic retries and a warning when the module displays a previously fetched roster.
