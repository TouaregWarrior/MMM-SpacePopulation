# MMM-SpacePopulation

A [MagicMirror²](https://magicmirror.builders/) module by TouaregWarrior showing the number of people currently in space, with a breakdown by space station and a rotating crew list showing country flags, space agencies, spacecraft and days since launch. Fully configurable with automatic updates and no API key required.

## Example

![Screengrab](MMM-SpacePopulation.png)

## Features

- Keep the population total visible as crew pages rotate.
- Display occupied stations and group unidentified flights under Other.
- Show agency, spacecraft and completed 24-hour periods since launch. A dash means data is unavailable.
- Keep the last successful roster in memory with a warning if an update fails.

The [People in Space feed by corquaid](https://github.com/corquaid/international-space-station-APIs) covers orbital and deep-space flights and excludes suborbital trips. Changes can lag launches and returns. The spacecraft column shows the reported vehicle, not necessarily the current location.

## Requirements

MagicMirror², Node.js 20 or later compatible with your mirror, and internet access. No API key or additional npm packages required.

## Installation

Extract the ZIP into ~/MagicMirror/modules so the main file is MMM-SpacePopulation/MMM-SpacePopulation.js. To install from GitHub, run

```bash
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-SpacePopulation.git
```

Configure and restart MagicMirror².

## Updating

Replace the module folder with the new ZIP contents or update a Git installation with

```bash
cd ~/MagicMirror/modules/MMM-SpacePopulation
git pull
```

Restart MagicMirror². If your PM2 process is named MagicMirror, run `pm2 restart MagicMirror`.

## Configuration

Minimal example for config/config.js

```js
{
  { 
    module: "MMM-SpacePopulation", 
    position: "top_right" 
  },
]
```

Full entry for an existing modules array

```js
{
  module: "MMM-SpacePopulation",
  position: "top_right",
  config: {
    title: "Space population",
    width: "450px",
    showUpdateTime: true,
    showFlags: true,
    stationMappings: {},
    updateInterval: 3600000,
    rotationInterval: 15000,
    rowsPerPage: 5
  }
},
```

## Configuration Options

| Option | Default | Description |
| --- | --- | --- |
| title | Space population | Internal heading. Omit the optional MagicMirror header to avoid a second heading. |
| width | 450px | CSS width or pixel number. |
| showUpdateTime | true | Show local fetch time in brackets including seconds. |
| stationMappings | `{}` | Map exact spacecraft names to station labels, ignoring case. |
| showFlags | true | Show a local flag before each name when the feed supplies a recognised country code. |
| updateInterval | 3600000 | Milliseconds between requests, minimum 300000. |
| rotationInterval | 15000 | Milliseconds per page, minimum 3000. |
| rowsPerPage | 5 | Positive integer. Use a higher value to fit more crew on one page. |

### Station counts

Each person counts once. A reported station name comes first (station, station_name or space_station, as a string or an object with a name). Next comes the ISS flag, then your mappings. Remaining Shenzhou flights count towards Tiangong by inference, even during transit. Other covers all remaining crew. Only groups with crew appear.

For example, if a future feed lists a spacecraft called "Example Flight 1" without a station name, add this setting inside config. Replace the example with the exact spacecraft name reported by the feed.

```js
stationMappings: {
  "Example Flight 1": "Haven-1"
}
```

Use a mission-specific name where possible. Set a Shenzhou mission to "Other" to override the inference. Restart MagicMirror after editing config.js.

## Notifications

No public notifications. SPACE_POP_GET and SPACE_POP_DATA are internal socket messages.

Missing helper replies time out after 20 seconds. Failed requests retry after 30 seconds. Restart the MagicMirror server after replacing files.

## Development

Run `npm test` to check station counts, sorting, incomplete data, retries, metadata preservation and HTTP errors using local fixtures.

## Support

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

## License

[MIT](LICENSE.md)
 
Flag artwork from [flag-icons](https://github.com/lipis/flag-icons) 7.3.2, included under its [MIT licence](flags/LICENSE).

## Changelog

[Release history](CHANGELOG.md)
