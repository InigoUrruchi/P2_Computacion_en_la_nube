window.addEventListener("DOMContentLoaded", () => {
    fetch("navbar.html")
        .then(res => res.text())
        .then(html => {
            document.getElementById("navbar-container").innerHTML = html;
        })
});


/*Crear el filtro por categorias*/
$.fn.dataTable.ext.search.push(function (settings, data) {

    const seleccionadas = Array.from(
        document.querySelectorAll('input[name="categoria"]:checked')
    ).map(c => c.value);

    if (seleccionadas.length === 0) return true;

    const categoriaFila = data[4].toLowerCase();

    return seleccionadas.includes(categoriaFila);
});

    /* Esperar a que todas las promesas terminen*/
    Promise.all(fetches).then(productos => {
        const tbody = document.getElementById("body_carrito");

        /*Inicializamos DataTable **solo después de agregar todas las filas*/
        tabla_carrito = new DataTable("#table_carrito", {
            info: false,
            pageLength: 10,
            lengthChange: false,
            responsive: true,
            columnDefs: [
                { targets: 2, visible: false, searchable: true },
                { targets: 3, visible: false, orderable: true },
                { targets: 4, visible: false },
                { targets: 1, orderData: [3] },
                { targets: 0, orderable: false },
            ]
        });
        buscador = document.getElementById("buscador_carrito");
        ordenar_precio = document.getElementById("orden_precio_carrito");

        filtrar_categoria(tabla_carrito);
        searcher(tabla_carrito, buscador);
        ordenar(tabla_carrito, ordenar_precio);
    });

function cargar_estadisticas() {
    token = localStorage.getItem("token")
    fetch("https://practicaprogramacionweb.duckdns.org/products", {
        method: 'GET',
        headers: {
            "accept": "/",
            "Authorization": `Bearer ${token}`,
        },
    })
        .then(response => response.json())

        .then(data => {
            productos_vendidos = data.filter(producto => producto.state == "Comprado").length;
            productos_no_vendidos = data.filter(producto => producto.state == "En venta").length;

            const grafica = document.getElementById('grafica').getContext('2d');

                grafica = new Chart(grafica, {
                type: 'bar', // también puede ser 'pie' o 'doughnut'
                data: {
                    labels: ['Vendidos', 'No vendidos'],
                    datasets: [{
                        label: 'Cantidad de productos',
                        data: [productos_vendidos, productos_no_vendidos],
                        backgroundColor: [
                            'rgba(54, 162, 235, 0.6)',
                            'rgba(255, 136, 0, 1)'
                        ],
                        borderColor: [
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 179, 0, 1)'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        });

    fetch("/api/docs", {
        method: 'GET',
        headers: {
            "accept": "/",
            "Authorization": `Bearer ${token}`,
        },
    })
        .then(response => response.json())
        .then(data => {
            if (data) {
                const map = new ol.Map({
                    target: 'map',
                    layers: [
                        new ol.layer.Tile({ source: new ol.source.OSM() })
                    ],
                    view: new ol.View({
                        center: ol.proj.fromLonLat([-3.70256, 40.4165]),
                        zoom: 2
                    })
                });

                // Añadir marcadores
        data.forEach(usuario => {
            if (usuario.latitude !== undefined && usuario.longitude !== undefined) {
                const pin = document.createElement('i');
                pin.className = 'pin fa-solid fa-map-pin';
                pin.style.color = "#f50f4c";
                pin.title = usuario.email || "";

                const marker = new ol.Overlay({
                    position: ol.proj.fromLonLat([usuario.longitude, usuario.latitude]),
                    positioning: 'bottom-center',
                    element: pin,
                    stopEvent: false
                });

                map.addOverlay(marker);
            }
        });
    }
})
}