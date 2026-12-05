// ==========================================
// THE GEOGRAPHY OF ABSENCE
// Interactive historical scrollytelling map
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // ======================================
    // 1. WEBSITE COLORS
    // ======================================

    const colors = {
        background: "#191e22",
        parchment: "#eee4ce",
        red: "#a64b43",
        gold: "#c2a36b",
        olive: "#788575",
        outline: "#51483b"
    };

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    // ======================================
    // 2. INITIALIZE LEAFLET MAP
    // ======================================

    const map = L.map("map", {
        center: [35.10, 33.35],
        zoom: 9,
        minZoom: 5,
        maxZoom: 20,
        scrollWheelZoom: false,
        zoomControl: true
    });


    // ======================================
    // 3. STADIA ALIDADE SMOOTH BASEMAP
    // ======================================

    const Stadia_AlidadeSmooth = L.tileLayer(
        "https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.{ext}",
        {
            minZoom: 0,
            maxZoom: 20,

            attribution:
                '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> ' +
                '&copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> ' +
                '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',

            ext: "png"
        }
    );

    Stadia_AlidadeSmooth.addTo(map);

    L.control.scale({
        position: "bottomright",
        imperial: false,
        metric: true
    }).addTo(map);


    // ======================================
    // 4. CREATE MAP LAYERS
    // ======================================

    const villageLayer = L.layerGroup();
    const disappearanceLayer = L.layerGroup();
    const kythreaLayer = L.layerGroup();

    const allLayers = [
        villageLayer,
        disappearanceLayer,
        kythreaLayer
    ];

    let villageData = null;
    let disappearanceData = null;

    let activeScene = null;
    let activeFilter = "missing_count";

    let villageError = false;
    let disappearanceError = false;


    // ======================================
    // 5. MAP EXTENTS
    // ======================================

    const cyprusBounds = L.latLngBounds(
        [34.50, 32.15],
        [35.75, 34.65]
    );

    const regionalBounds = L.latLngBounds(
        [34.40, 32.10],
        [41.00, 36.20]
    );

    function mapPadding() {

        if (window.innerWidth > 900) {

            return {
                paddingTopLeft: [400, 80],
                paddingBottomRight: [40, 70]
            };

        }

        return {
            paddingTopLeft: [25, 80],
            paddingBottomRight: [25, 70]
        };

    }

    function showBounds(bounds, animate = true) {

        map.stop();

        const options = {
            ...mapPadding(),
            duration: 1.8,
            animate: animate && !reduceMotion
        };

        if (animate && !reduceMotion) {

            map.flyToBounds(bounds, options);

        } else {

            map.fitBounds(bounds, options);

        }

    }

    function showIsland(animate = true) {

        showBounds(cyprusBounds, animate);

    }


    // ======================================
    // 6. GENERAL HELPER FUNCTIONS
    // ======================================

    function clearLayers() {

        allLayers.forEach(layer => {

            if (map.hasLayer(layer)) {

                map.removeLayer(layer);

            }

        });

    }

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    }

    function setMapTitle(title) {

        setText("map-title", title);

    }

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }

    function circleRadius(count) {

        return 3 * Math.sqrt(Math.max(0, count));

    }

    function getCount(properties, field) {

        return Number(properties[field]) || 0;

    }

    function getFeatures(data) {

        return data?.features || [];

    }

    function validPoint(feature) {

        return (
            feature.geometry &&
            feature.geometry.type === "Point" &&
            Array.isArray(feature.geometry.coordinates) &&
            Number.isFinite(feature.geometry.coordinates[0]) &&
            Number.isFinite(feature.geometry.coordinates[1])
        );

    }

    function sumField(data, field) {

        return getFeatures(data)
            .filter(validPoint)
            .reduce((total, feature) => {

                return total +
                    getCount(feature.properties, field);

            }, 0);

    }


    // ======================================
    // 7. DYNAMIC MAP LEGEND
    // ======================================

    function hideLegend() {

        const legend = document.getElementById("legend");

        if (legend) {

            legend.style.display = "none";

        }

    }

    function showLegend(title, color, description) {

        const legend = document.getElementById("legend");

        if (!legend) return;

        legend.style.display = "block";

        legend.innerHTML = `

            <h4>${title}</h4>

            <svg
                viewBox="0 0 220 90"
                width="100%"
                aria-label="Proportional circle legend">

                <circle
                    cx="18" cy="35" r="3"
                    fill="${color}"
                    stroke="${colors.outline}"
                    stroke-width="1"/>

                <circle
                    cx="57" cy="35" r="9.49"
                    fill="${color}"
                    stroke="${colors.outline}"
                    stroke-width="1"/>

                <circle
                    cx="113" cy="35" r="15"
                    fill="${color}"
                    stroke="${colors.outline}"
                    stroke-width="1"/>

                <circle
                    cx="185" cy="35" r="25.98"
                    fill="${color}"
                    stroke="${colors.outline}"
                    stroke-width="1"/>

                <g
                    fill="${colors.parchment}"
                    font-size="11"
                    text-anchor="middle">

                    <text x="18" y="78">1</text>
                    <text x="57" y="78">10</text>
                    <text x="113" y="78">25</text>
                    <text x="185" y="78">75</text>

                </g>

            </svg>

            <p>Number of individuals</p>

            <small>${description}</small>

        `;

    }


    // ======================================
    // 8. POPUP CONTENT
    // ======================================

    function createPopup(properties, type) {

        const name = escapeHTML(
            properties.name ||
            properties.geographic_area ||
            "Unknown location"
        );

        const total = getCount(
            properties,
            "missing_count"
        );

        const identified = getCount(
            properties,
            "identified_count"
        );

        const notIdentified = getCount(
            properties,
            "not_identified_count"
        );

        const percentage = total / 400 * 100;

        const originalLocations = escapeHTML(
            properties.original_locations || ""
        ).split(" | ").join("<br>");

        const precision = escapeHTML(
            properties.precision ||
            "Approximate community location"
        );

        let extraContent = "";

        if (type === "disappearance") {

            extraContent = `

                <hr>

                <strong>Included locations</strong>

                <p>${originalLocations || name}</p>

                <small>${precision}</small>

            `;

        }

        return `

            <div class="map-popup">

                <h3>${name}</h3>

                <p>
                    <strong>Total individuals:</strong>
                    ${total}
                </p>

                <p>
                    <strong>Identified:</strong>
                    ${identified}
                </p>

                <p>
                    <strong>Not marked as identified:</strong>
                    ${notIdentified}
                </p>

                <p>
                    <strong>Percentage of sample:</strong>
                    ${percentage.toFixed(2)}%
                </p>

                ${extraContent}

                <hr>

                <small>
                    Selected catalogue sample of
                    400 individuals.
                </small>

            </div>

        `;

    }


    // ======================================
    // 9. COMMUNITIES OF ORIGIN
    // ======================================

    function buildVillageLayer() {

        villageLayer.clearLayers();

        if (!villageData) return;

        const features = getFeatures(villageData)
            .filter(validPoint)
            .sort((a, b) => {

                return getCount(
                    b.properties,
                    activeFilter
                ) - getCount(
                    a.properties,
                    activeFilter
                );

            });

        const fillColor =
            activeFilter === "identified_count"
                ? colors.olive
                : colors.red;

        features.forEach(feature => {

            const p = feature.properties;

            const count = getCount(
                p,
                activeFilter
            );

            if (count <= 0) return;

            const [lon, lat] =
                feature.geometry.coordinates;

            L.circleMarker([lat, lon], {

                radius: circleRadius(count),

                color: colors.outline,
                weight: 1.2,

                fillColor: fillColor,
                fillOpacity: 0.78

            })

            .bindTooltip(
                `${escapeHTML(p.name)}: ${count} individuals`
            )

            .bindPopup(
                createPopup(p, "origin"),
                {
                    maxWidth: 320
                }
            )

            .addTo(villageLayer);

        });

        setText(
            "sample-count",
            sumField(villageData, "missing_count")
        );

        setText(
            "community-count",
            features.length
        );

        updateVillageSummary();

    }

    function updateVillageSummary() {

        if (!villageData) return;

        const total = sumField(
            villageData,
            activeFilter
        );

        const descriptions = {

            missing_count:
                "individuals in the selected sample",

            identified_count:
                "individuals recorded as identified",

            not_identified_count:
                "individuals not marked as identified"

        };

        setText(
            "village-summary",
            `${total} ${descriptions[activeFilter]}.`
        );

    }


    // ======================================
    // 10. DISAPPEARANCE AREAS
    // ======================================

    function buildDisappearanceLayer() {

        disappearanceLayer.clearLayers();

        if (!disappearanceData) return;

        const features = getFeatures(disappearanceData)
            .filter(validPoint)
            .sort((a, b) => {

                return getCount(
                    b.properties,
                    "missing_count"
                ) - getCount(
                    a.properties,
                    "missing_count"
                );

            });

        features.forEach(feature => {

            const p = feature.properties;

            const count = getCount(
                p,
                "missing_count"
            );

            if (count <= 0) return;

            const [lon, lat] =
                feature.geometry.coordinates;

            L.circleMarker([lat, lon], {

                radius: circleRadius(count),

                color: colors.outline,
                weight: 1.3,

                fillColor: colors.gold,
                fillOpacity: 0.82

            })

            .bindTooltip(
                `${escapeHTML(p.name)}: ${count} individuals`
            )

            .bindPopup(
                createPopup(p, "disappearance"),
                {
                    maxWidth: 350
                }
            )

            .addTo(disappearanceLayer);

        });

        updateDisappearanceSummary();

    }

    function updateDisappearanceSummary() {

        if (!disappearanceData) return;

        const mappedCount = sumField(
            disappearanceData,
            "missing_count"
        );

        const unmappedCount = 400 - mappedCount;

        const coverage = (
            mappedCount / 400 * 100
        ).toFixed(1);

        setText(
            "disappearance-count",
            mappedCount
        );

        setText(
            "disappearance-coverage",
            `${coverage}%`
        );

        setText(
            "disappearance-summary",

            `${mappedCount} of 400 individuals are ` +
            `geographically represented. ` +
            `${unmappedCount} records remain unmapped.`
        );

    }


    // ======================================
    // 11. KYTHREA FAMILY STORY
    // ======================================

    function buildKythreaLayer() {

        kythreaLayer.clearLayers();

        if (!villageData) return;

        const feature = getFeatures(villageData)
            .find(f => {

                return (
                    f.properties.name === "Kythrea" &&
                    validPoint(f)
                );

            });

        if (!feature) return;

        const [lon, lat] =
            feature.geometry.coordinates;

        L.circleMarker([lat, lon], {

            radius: 13,

            color: colors.outline,
            weight: 2,

            fillColor: colors.gold,
            fillOpacity: 0.9

        })

        .bindTooltip(
            "Kythrea — A family story",
            {
                permanent: true,
                direction: "top",
                offset: [0, -12]
            }
        )

        .bindPopup(
            createPopup(feature.properties, "origin")
        )

        .addTo(kythreaLayer);

    }


    // ======================================
    // 12. SCROLLING MAP SCENES
    // ======================================

    function activateScene(
        scene,
        animate = true,
        force = false
    ) {

        if (scene === activeScene && !force) {

            return;

        }

        activeScene = scene;

        clearLayers();
        hideLegend();

        map.closePopup();

        switch (scene) {

            // ----------------------------------
            // SCENE 1: CYPRUS OVERVIEW
            // ----------------------------------

            case "overview":

                setMapTitle(
                    "Cyprus: An Island Divided"
                );

                showIsland(animate);

                break;


            // ----------------------------------
            // SCENE 2: KYTHREA
            // ----------------------------------

            case "kythrea":

                setMapTitle(
                    "Kythrea: A Place Called Home"
                );

                kythreaLayer.addTo(map);

                map.stop();

                map.setView(
                    [35.247646, 33.43],
                    12,
                    {
                        animate:
                            animate && !reduceMotion
                    }
                );

                break;


            // ----------------------------------
            // SCENE 3: COMMUNITIES OF ORIGIN
            // ----------------------------------

            case "villages":

                setMapTitle(
                    "Where They Came From"
                );

                villageLayer.addTo(map);

                showIsland(animate);

                showLegend(

                    "Communities of Origin",

                    activeFilter === "identified_count"
                        ? colors.olive
                        : colors.red,

                    villageError
                        ? "Community data could not be loaded."
                        : "Approximate community locations from the selected catalogue sample."

                );

                break;


            // ----------------------------------
            // SCENE 4: DISAPPEARANCE AREAS
            // ----------------------------------

            case "disappearances":

                setMapTitle(
                    "Where They Disappeared"
                );

                disappearanceLayer.addTo(map);

                showIsland(animate);

                const mappedCount = sumField(
                    disappearanceData,
                    "missing_count"
                );

                showLegend(

                    "Arrest or Disappearance Areas",

                    colors.gold,

                    disappearanceError
                        ? "Disappearance data could not be loaded."
                        : `${mappedCount} of 400 individuals represented. Approximate geographic areas, not exact disappearance sites.`

                );

                break;


            // ----------------------------------
            // SCENE 5: BEYOND CYPRUS
            // ----------------------------------

            case "turkey":

                setMapTitle(
                    "Beyond the Island"
                );

                disappearanceLayer.addTo(map);

                showBounds(
                    regionalBounds,
                    animate
                );

                showLegend(

                    "Arrest or Disappearance Areas",

                    colors.gold,

                    "Turkish detention locations are represented using approximate city-level references."

                );

                break;


            // ----------------------------------
            // SCENE 6: CYPRUS TODAY
            // ----------------------------------

            case "today":

                setMapTitle(
                    "Cyprus Today"
                );

                showIsland(animate);

                break;


            default:

                showIsland(animate);

        }

    }


    // ======================================
    // 13. VILLAGE FILTER
    // ======================================

    const villageFilter = document.getElementById(
        "village-filter"
    );

    if (villageFilter) {

        villageFilter.addEventListener(
            "change",
            function () {

                activeFilter = this.value;

                buildVillageLayer();

                if (activeScene === "villages") {

                    showLegend(

                        "Communities of Origin",

                        activeFilter === "identified_count"
                            ? colors.olive
                            : colors.red,

                        "Selected identification category."

                    );

                }

            }
        );

    }


    // ======================================
    // 14. SCROLL DETECTION
    // ======================================

    const steps = Array.from(
        document.querySelectorAll(".step[data-scene]")
    );

    let ticking = false;

    function updateScrollScene() {

        const viewportCenter =
            window.innerHeight * 0.5;

        let closestStep = null;
        let closestDistance = Infinity;

        steps.forEach(step => {

            const rect =
                step.getBoundingClientRect();

            if (
                rect.bottom <= 0 ||
                rect.top >= window.innerHeight
            ) {

                return;

            }

            const center =
                rect.top + rect.height / 2;

            const distance = Math.abs(
                center - viewportCenter
            );

            if (distance < closestDistance) {

                closestDistance = distance;
                closestStep = step;

            }

        });

        if (closestStep) {

            steps.forEach(step => {

                step.classList.toggle(
                    "active",
                    step === closestStep
                );

            });

            activateScene(
                closestStep.dataset.scene
            );

        }

        ticking = false;

    }

    window.addEventListener(

        "scroll",

        function () {

            if (!ticking) {

                window.requestAnimationFrame(
                    updateScrollScene
                );

                ticking = true;

            }

        },

        {
            passive: true
        }

    );


    // ======================================
    // 15. RESET MAP BUTTON
    // ======================================

    const resetButton = document.getElementById(
        "reset-map"
    );

    if (resetButton) {

        resetButton.addEventListener(

            "click",

            function () {

                activateScene(
                    activeScene || "overview",
                    true,
                    true
                );

            }

        );

    }


    // ======================================
    // 16. PAGE READING PROGRESS
    // ======================================

    function updateProgress() {

        const progressBar = document.querySelector(
            "#progress-bar, #reading-progress, .progress-bar"
        );

        if (!progressBar) return;

        const scrollableHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const percentage =
            scrollableHeight > 0
                ? window.scrollY / scrollableHeight * 100
                : 0;

        progressBar.style.width =
            `${Math.min(100, Math.max(0, percentage))}%`;

    }

    window.addEventListener(
        "scroll",
        updateProgress,
        {
            passive: true
        }
    );


    // ======================================
    // 17. DEMOGRAPHIC AGE CHART
    // ======================================

    const ageData = [

        {
            label: "0–16",
            count: 30
        },

        {
            label: "17–39",
            count: 1033
        },

        {
            label: "40–59",
            count: 241
        },

        {
            label: "60+",
            count: 315
        }

    ];

    const ageChart = document.getElementById(
        "age-chart"
    );

    if (ageChart) {

        ageChart.innerHTML = ageData.map(item => {

            const width =
                item.count / 1033 * 100;

            return `

                <div class="age-row">

                    <span class="age-label">
                        ${item.label}
                    </span>

                    <div class="age-track">

                        <div
                            class="age-fill"
                            style="width:${width}%">
                        </div>

                    </div>

                    <span class="age-value">
                        ${item.count.toLocaleString()}
                    </span>

                </div>

            `;

        }).join("");

    }


    // ======================================
    // 18. CMP HISTORICAL STATISTICS
    // ======================================

    const cmpTotal = 2002;
    const cmpIdentified = 1085;
    const cmpRemaining = cmpTotal - cmpIdentified;

    setText(
        "identified",
        cmpIdentified.toLocaleString()
    );

    setText(
        "remaining",
        cmpRemaining.toLocaleString()
    );

    setText(
        "statistics-date",
        "31 October 2026"
    );

    const cmpBar = document.getElementById(
        "cmp-identified-bar"
    );

    if (cmpBar) {

        cmpBar.style.width =
            `${cmpIdentified / cmpTotal * 100}%`;

    }


    // ======================================
    // 19. LOAD GEOJSON DATA
    // ======================================

    async function loadGeoJSON(path) {

        const response = await fetch(path);

        if (!response.ok) {

            throw new Error(
                `Unable to load ${path}: ${response.status}`
            );

        }

        const data = await response.json();

        if (
            data.type !== "FeatureCollection" ||
            !Array.isArray(data.features)
        ) {

            throw new Error(
                `Invalid GeoJSON: ${path}`
            );

        }

        return data;

    }

    async function initializeData() {

        const results = await Promise.allSettled([

            loadGeoJSON("data/villages.geojson"),

            loadGeoJSON("data/disappearances.geojson")

        ]);

        // Communities of origin

        if (results[0].status === "fulfilled") {

            villageData = results[0].value;

            buildVillageLayer();
            buildKythreaLayer();

            console.log(
                "Origin communities loaded:",
                villageData.features.length
            );

        } else {

            villageError = true;

            console.error(
                results[0].reason
            );

            setText(
                "village-summary",
                "Community data could not be loaded."
            );

        }

        // Disappearance areas

        if (results[1].status === "fulfilled") {

            disappearanceData = results[1].value;

            buildDisappearanceLayer();

            console.log(
                "Disappearance areas loaded:",
                disappearanceData.features.length
            );

            console.log(
                "Individuals represented:",
                sumField(
                    disappearanceData,
                    "missing_count"
                )
            );

        } else {

            disappearanceError = true;

            console.error(
                results[1].reason
            );

            setText(
                "disappearance-summary",
                "Disappearance data could not be loaded."
            );

        }

        activateScene(
            activeScene || "overview",
            false,
            true
        );

        updateScrollScene();

    }


    // ======================================
    // 20. RESPONSIVE MAP
    // ======================================

    window.addEventListener(

        "resize",

        function () {

            map.invalidateSize();

            activateScene(
                activeScene || "overview",
                false,
                true
            );

        }

    );


    // ======================================
    // 21. START WEBSITE
    // ======================================

    activateScene(
        "overview",
        false,
        true
    );

    initializeData();

    updateProgress();

});