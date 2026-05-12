import "./styles.css";
const addressTitle = document.querySelector("#address-title");
const addressSearch = document.querySelector("#address-search");
const submitButton = document.querySelector("button");
const currentStatus = document.querySelector("#current-status");
const weekForecast = document.querySelector("#week-forecast");
const loader = document.querySelector("#loading");

async function getVCResponse(address) {
    address = encodeURIComponent(address); // Wasn't taught this encode thing but apparently VC API just searches what you link.
    const response = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${address}?key=GFJCLFXZS6DUR5V7LNH5M3VPZ`);
    return response;
}

function processJSON(json) {
    const truncatedObject = {};
    truncatedObject.address = json.resolvedAddress.charAt(0).toUpperCase() + json.resolvedAddress.slice(1);
    truncatedObject.days = json.days;
    truncatedObject.now = json.currentConditions;
    truncatedObject.description = json.description;
    return truncatedObject;
}

async function VCRequest(address) {
    const response = await getVCResponse(address);
    if (response.ok) {
        return processJSON(await response.json());
    } else {
        return false;
    }
}

function populateDays(week) {
    for(let i = 0; i < 7; i++) {
        addDay(week[i]);
    }
}

function addDay(day){
    const dayDiv = document.createElement("div");
    const date = document.createElement("p");
    const desc = document.createElement("p");
    dayDiv.appendChild(date);
    dayDiv.appendChild(desc);
    dayDiv.classList.add("day");
    dayDiv.classList.add(day.conditions.replaceAll(" ", "-").replaceAll(",", "").replaceAll("/", "").toLowerCase());
    date.textContent = day.datetime;
    desc.textContent = day.description;
    weekForecast.appendChild(dayDiv);
}

submitButton.addEventListener("click", async () => {
    weekForecast.textContent = "";
    submitButton.disabled = true;
    loader.textContent = "Loading...";
    const weatherObject = await VCRequest(addressSearch.value);
    submitButton.disabled = false;
    loader.textContent = "";
    if (!weatherObject) {
        currentStatus.textContent = "Something went wrong, check the address or try again.";
        return;
    }

    addressTitle.textContent = weatherObject.address;
    currentStatus.textContent = weatherObject.description;

    populateDays(weatherObject.days);
});