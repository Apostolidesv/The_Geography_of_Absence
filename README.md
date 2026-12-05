# The Geography of Absence: Cyprus, 1974

## Project Overview

The Geography of Absence is an interactive web mapping project exploring the human and geographic consequences of the 1974 conflict in Cyprus. Through historical photographs, personal family history, interactive maps, and demographic statistics, the project examines where missing individuals came from, where their disappearances were recorded, and the lasting effects of displacement on Cypriot communities.

#### Target Audience

This project is designed for individuals interested in history, geography, humanitarian issues, and the lasting consequences of conflict and displacement. The website is intended to be accessible to a general audience, including individuals with limited knowledge of Cyprus or experience with geographic information systems (GIS).

The project combines visual storytelling with interactive maps to communicate historical and geographic information in an accessible, engaging, and meaningful way.

#### User Experience

Upon entering the website, users are introduced to the events of 1974 through historical photography and accompanying text. As users scroll, they learn about the historical context of the conflict and its human consequences through a personal family story connected to the village of Kythrea.

The interactive map introduces users to the geography of Cyprus before displaying the communities of origin of 400 individuals selected from the Missing Persons Catalogue. Users can select proportional circles to retrieve information about individual communities and filter the data by identification status.

As users continue scrolling, the map transitions to recorded arrest or disappearance areas before expanding geographically to reveal detention locations in Turkey.

The experience concludes with demographic graphics and identification statistics, providing insight into the scale of the humanitarian crisis and the ongoing efforts to identify missing individuals. The project encourages reflection on the consequences of conflict, displacement, and loss experienced by Cypriot communities.

#### Requirements

| # | Name | Info |
|---|---|---|
| 1 | Basemap | Stadia Maps Alidade Smooth, OpenStreetMap, and OpenMapTiles. |
| 2 | Communities of Origin | Proportional circles representing the communities of origin of 400 individuals. |
| 3 | Disappearance Locations | Proportional circles representing consolidated arrest or disappearance areas. |
| 4 | Historical Photography | Archival photographs documenting conflict and displacement. |
| 5 | Demographic Graphics | Charts illustrating age, gender, and marital status. |
| 6 | Legends | Proportional symbol legends explaining the number of individuals represented. |
| 7 | Narrative | Historical context, personal family history, and humanitarian information. |
| 8 | Identification Statistics | Statistics documenting the ongoing work of identifying missing individuals. |

#### Interaction

| # | Interaction | Info |
|---|---|---|
| 1 | Scroll | Primary means of navigating the narrative and triggering map transitions. |
| 2 | Point Selection | Click proportional circles to retrieve information about each geographic area. |
| 3 | Data Filter | Filter communities of origin by identification status. |
| 4 | Zoom and Pan | Explore the geography of Cyprus and surrounding regions. |
| 5 | Reset Button | Return the map to the geographic extent associated with the current narrative section. |

#### Data Sources

- [Missing Persons Catalogue](https://www.missing-cy.org.cy/en/catalogue)
- [Committee on Missing Persons in Cyprus](https://www.cmp-cyprus.org/)
- [The Guardian — Cyprus, 40 Years After the Turkish Invasion](https://www.theguardian.com/world/2014/jul/06/turkish-invasion-divided-cyprus-40-years-on-eyewitness-greek-cypriot-family)
- [UNHCR — Iconic Refugee Photographs](https://www.unhcr.org/spotlight/2022/06/iconic-refugee-photos-colourized/)
- [On the Border of War and Peace](https://centreforjournalism-kent.shorthandstories.com/OnTheBorderOfWarAndPeace/index.html)
- [OpenStreetMap](https://www.openstreetmap.org/)
- [Stadia Maps](https://stadiamaps.com/)

#### Methodology and Limitations

The interactive maps use a selected sample of 400 individuals from the Missing Persons Catalogue. Data were cleaned, grouped, and geocoded using Python, Pandas, GeoPandas, and OpenStreetMap. The resulting datasets were exported as GeoJSON files and visualized using Leaflet.

Smaller localities were consolidated into broader geographic areas where appropriate. Map points represent approximate geographic references rather than exact historical disappearance sites. Unresolved locations were excluded from the map but retained in the underlying dataset. The selected sample does not represent the complete population of missing persons.

#### Technologies Used

- HTML
- CSS
- JavaScript
- Leaflet
- Python
- Jupyter Notebook
- Pandas and GeoPandas
- GitHub Pages
