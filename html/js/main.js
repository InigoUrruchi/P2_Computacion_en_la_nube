window.addEventListener("DOMContentLoaded", () => {
    fetch("navbar.html")
        .then(res => res.text())
        .then(html => {
            document.getElementById("navbar-container").innerHTML = html;
        })
});
let chart = null

function init() {
    seleccionar_sensores()
    cargar_mensajes_iot
    setInterval(cargar_mensajes_iot, 5000);
}

function cargar_estadisticas() {
    token = localStorage.getItem("token")
    sensor_id = document.getElementById("select_sensores").value
    start_date = document.getElementById("fecha").value
    start_hour = document.getElementById("hora").value
    timestamp_start = `${start_date}T${start_hour}:00.00000Z`

    let url = `/api/sensors/${sensor_id}/`;

    if (start_date && start_hour) {
        const localDate = new Date(`${start_date}T${start_hour}`);
        const timestamp_start = localDate.toISOString();
        url += `?start_time=${encodeURIComponent(timestamp_start)}`;
    }
    fetch(url, {
        method: 'GET',
        headers: {
            "accept": "/",
            "Authorization": `Bearer ${token}`,
        },
    })

        .then(response => response.json())

        .then(data => {
            valores = data.map(d => d.value)
            tiempos = data.map(d => d.timestamp)

            const grafica = document.getElementById('grafica').getContext('2d');

            // Destruir la gráfica anterior si existe
            if (chart) chart.destroy();

            chart = new Chart(grafica, {
                type: 'line',
                data: {
                    labels: tiempos,
                    datasets: [{
                        label: sensor_id,
                        data: valores,
                        backgroundColor: [
                            'rgba(54, 162, 235, 1)'
                        ],
                        borderColor: [
                            'rgba(54, 162, 235, 1)',
                        ],
                        borderWidth: 1

                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            title: {
                                display: true,
                                text: 'Tiempo'
                            }
                        },
                        y: {
                            beginAtZero: true
                        }
                    }
                },
            });
        });
}

function seleccionar_sensores() {
    token = localStorage.getItem("token")
    fetch("/api/sensors/", {
        method: 'GET',
        headers: {
            "accept": "/",
            "Authorization": `Bearer ${token}`,
        },
    })
        .then(response => response.json())
        .then(data => {
            sensores = data;
            localStorage.setItem("sensores", JSON.stringify(sensores))
            select = document.getElementById("select_sensores")
            start_date = document.getElementById("fecha")
            start_hour = document.getElementById("hora")
            select.addEventListener("change", cargar_estadisticas)
            start_date.addEventListener("change", cargar_estadisticas)
            start_hour.addEventListener("change", cargar_estadisticas)
            sensores.forEach(sensor => {
                option = document.createElement("option")
                option.value = sensor
                option.textContent = sensor
                select.appendChild(option)
            })
        })
}

old_id = null

function cargar_mensajes_iot() {
    fetch("http://13.36.227.147/api/iot/messages/", {
        method: "GET",
        headers: {"accept": "/"}
    })
    .then( response => response.json())
    .then(data => {
        mensaje =  data;
        console.log(mensaje)
        contenedor_mensajes = document.getElementById("mensajes_iot")
        p = document.createElement("p")
        id = mensaje.id
        if (id !== old_id) {
            p = document.createElement("p")
            p.innerHTML=mensaje.message
            contenedor_mensajes.appendChild(p)
        }
        old_id = id
        })
    }

