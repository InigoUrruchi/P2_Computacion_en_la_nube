window.addEventListener("DOMContentLoaded", () => {
    fetch("navbar.html")
        .then(res => res.text())
        .then(html => {
            document.getElementById("navbar-container").innerHTML = html;
        })
});
let chart = null
function cargar_estadisticas() {
    token = localStorage.getItem("token")
    sensor_id = document.getElementById("select_sensores").value
    console.log(sensor_id)
    fetch(`/api/sensors/${sensor_id}`, {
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
                        x: { title: {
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
            select.addEventListener("change", cargar_estadisticas)
            sensores.forEach(sensor => {
                option = document.createElement("option")
                option.value = sensor
                option.textContent = sensor
                select.appendChild(option)
            })
        })
}