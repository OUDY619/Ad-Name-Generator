document.addEventListener('DOMContentLoaded', () => {

    // ==================================
    // ======  GLOBAL TAB SWITCHING  ======
    // ==================================
    const tabLinks = document.querySelectorAll('.tab-link');
    const contentPanels = document.querySelectorAll('.content-panel');

    tabLinks.forEach(tab => {
        tab.addEventListener('click', () => {
            // Deactivate all tabs and hide all panels
            tabLinks.forEach(link => link.classList.remove('active'));
            contentPanels.forEach(panel => panel.classList.add('hidden'));

            // Activate the clicked tab and show the corresponding panel
            const tabName = tab.dataset.tab;
            tab.classList.add('active');
            document.getElementById(`${tabName}-content`).classList.remove('hidden');
        });
    });

    // ==================================
    // ====== URL BUILDER LOGIC =======
    // ==================================
    const urlBuilderInputs = document.querySelectorAll('#baseUrl, #utmSource, #utmMedium, #utmCampaign, #utmContent, #utmTerm, #addPlacement, #addAdId');
    const finalUrlTextarea = document.getElementById('finalUrl');
    const copyUrlButton = document.getElementById('copyUrlButton');

    function updateUrl() {
        const baseUrl = document.getElementById('baseUrl').value.trim();
        if (!baseUrl) {
            finalUrlTextarea.value = '';
            return;
        }

        const params = new URLSearchParams();
        const utmSource = document.getElementById('utmSource').value.trim();
        const utmMedium = document.getElementById('utmMedium').value.trim();
        const utmCampaign = document.getElementById('utmCampaign').value.trim();
        const utmContent = document.getElementById('utmContent').value.trim();
        const utmTerm = document.getElementById('utmTerm').value.trim();

        if (utmSource) params.append('utm_source', utmSource);
        if (utmMedium) params.append('utm_medium', utmMedium);
        if (utmCampaign) params.append('utm_campaign', utmCampaign);
        if (utmContent) params.append('utm_content', utmContent);
        if (utmTerm) params.append('utm_term', utmTerm);
        
        let queryString = params.toString();
        if (document.getElementById('addPlacement').checked) queryString += (queryString ? '&' : '') + 'placement={{placement}}';
        if (document.getElementById('addAdId').checked) queryString += (queryString ? '&' : '') + 'ad_id={{ad.id}}';
        
        const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
        finalUrlTextarea.value = `${cleanBaseUrl}?${queryString}`;
    }

    urlBuilderInputs.forEach(element => element.addEventListener('input', updateUrl));

    copyUrlButton.addEventListener('click', () => {
        finalUrlTextarea.select();
        navigator.clipboard.writeText(finalUrlTextarea.value).then(() => {
            copyUrlButton.textContent = 'Copied!';
            copyUrlButton.classList.add('copied');
            setTimeout(() => {
                copyUrlButton.textContent = 'Copy URL';
                copyUrlButton.classList.remove('copied');
            }, 2000);
        });
    });

    updateUrl(); // Initial call

    // ==================================
    // ==== AD NAME GENERATOR LOGIC =====
    // ==================================
    const ngInputs = document.querySelectorAll('#name-generator-content input, #name-generator-content select');
    const nameOutputContainer = document.getElementById('name-output-container');
    const copyNamesButton = document.getElementById('copyNamesButton');
    const downloadCsvButton = document.getElementById('downloadCsvButton');
    const nameGenResetButton = document.getElementById('nameGenReset');
    
    // --- Utility functions from your React app ---
    function defaultMonthTag() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }

    function cleanToken(s) {
        if (!s) return "";
        return String(s).replace(/\s+/g, " ").replace(/[|]+/g, "|").trim();
    }
    
    function csvEscape(s) {
        const str = String(s ?? "");
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
            return '"' + str.replace(/"/g, '""') + '"';
        }
        return str;
    }

    let currentNameSets = []; // Store the generated names globally for copy/download

    // --- Core logic to build names ---
    function buildNames(t, countAds) {
        const parts = (arr) => arr.filter(Boolean).map(cleanToken);
        const join = (arr) => parts(arr).join(t.delimiter);

        const campaign = join([t.objective, t.offer || t.brand, t.audience, `${t.geo}${t.placement ? ` - ${t.placement}` : ""}`, `${t.monthTag} ${t.version}`]);
        const adset = join([t.audience, `${t.geo}${t.placement ? ` - ${t.placement}` : ""}`, t.funnel, t.abTag]);
        const ads = Array.from({ length: countAds }, (_, i) => join([t.creativeType, t.angle, t.format, `${t.version}${countAds > 1 ? `-${i + 1}` : ""}`]));
        
        return [{ Type: "Campaign", Name: campaign }, { Type: "Ad Set", Name: adset }, ...ads.map(a => ({ Type: "Ad", Name: a }))];
    }
    
    // --- Main function to update the UI ---
    function updateNameGenerator() {
        const tokens = {
            platform: document.getElementById('ngPlatform').value,
            delimiter: document.getElementById('ngDelimiter').value,
            brand: document.getElementById('ngBrand').value,
            offer: document.getElementById('ngOffer').value,
            objective: document.getElementById('ngObjective').value,
            funnel: document.getElementById('ngFunnel').value,
            audience: document.getElementById('ngAudience').value,
            geo: document.getElementById('ngGeo').value,
            placement: document.getElementById('ngPlacement').value,
            lang: document.getElementById('ngLang').value,
            monthTag: document.getElementById('ngMonthTag').value,
            version: document.getElementById('ngVersion').value,
            creativeType: document.getElementById('ngCreativeType').value,
            angle: document.getElementById('ngAngle').value,
            format: document.getElementById('ngFormat').value,
            abTag: document.getElementById('ngAbTag').value,
        };
        const countAds = Number(document.getElementById('ngCountAds').value) || 1;

        currentNameSets = buildNames(tokens, countAds);
        
        nameOutputContainer.innerHTML = ''; // Clear previous results
        
        currentNameSets.forEach(row => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'p-3 rounded-2xl border bg-gray-50';
            rowDiv.innerHTML = `
                <div class="text-xs font-medium text-gray-500">${row.Type}</div>
                <div class="font-mono break-all">${row.Name}</div>
            `;
            nameOutputContainer.appendChild(rowDiv);
        });
    }

    // --- Event Listeners ---
    ngInputs.forEach(input => input.addEventListener('input', updateNameGenerator));

    copyNamesButton.addEventListener('click', () => {
        const text = currentNameSets.map(row => `${row.Type}: ${row.Name}`).join("\n");
        navigator.clipboard.writeText(text).then(() => {
            copyNamesButton.textContent = "Copied!";
            setTimeout(() => { copyNamesButton.textContent = "Copy All"; }, 1500);
        });
    });

    downloadCsvButton.addEventListener('click', () => {
        const header = ["Type", "Name"].join(",");
        const rows = currentNameSets.map(r => [r.Type, r.Name].map(csvEscape).join(",")).join("\n");
        const csv = header + "\n" + rows;

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ad_names_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    });

    function resetNameGeneratorForm() {
        document.getElementById('ngPlatform').value = "Meta";
        document.getElementById('ngDelimiter').value = " | ";
        document.getElementById('ngBrand').value = "Inaturel";
        document.getElementById('ngOffer').value = "";
        document.getElementById('ngObjective').value = "Conversion";
        document.getElementById('ngFunnel').value = "BOF";
        document.getElementById('ngAudience').value = "Broad";
        document.getElementById('ngGeo').value = "MA";
        document.getElementById('ngPlacement').value = "IG+FB Feed";
        document.getElementById('ngLang').value = "EN";
        document.getElementById('ngMonthTag').value = defaultMonthTag();
        document.getElementById('ngVersion').value = "V1";
        document.getElementById('ngCreativeType').value = "UGC Video";
        document.getElementById('ngAngle').value = "Problem-Solution";
        document.getElementById('ngFormat').value = "15s";
        document.getElementById('ngAbTag').value = "A";
        document.getElementById('ngCountAds').value = 1;
        updateNameGenerator(); // Refresh UI after resetting
    }
    
    nameGenResetButton.addEventListener('click', resetNameGeneratorForm);

    // Initial call for Ad Name Generator
    document.getElementById('ngMonthTag').value = defaultMonthTag();
    updateNameGenerator();
});