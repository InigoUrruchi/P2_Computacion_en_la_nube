function iniciar_sesion(event) {
    if (event) event.preventDefault();
    email = document.getElementById("email").value
    password = document.getElementById("contraseña").value

    fetch("/api/auth/login", {
        method: 'POST',
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: email, password: password })
    })

        .then(response => {
            if (!response.ok) {
                console.log("Error en la petición: " + response.status)
            }
            return response.json()
        })

        .then(data => {
            console.log(data)
            localStorage.setItem("token", data.access_token)
            localStorage.setItem("user", data.name)
            console.log(localStorage)

            window.location.href = "estadisticas.html"
        })
}

function registrar(event) {
    errores = false

    if (event) event.preventDefault()
    name = document.getElementById("usuario").value
    email = document.getElementById("email").value
    password = document.getElementById("contraseña").value
    confirmacion = document.getElementById("confirmacion").value

    function validar_correo() {
        const regex = /^[a-z0-9]+[@]+[a-z]+[.]+[a-z]+$/
        return regex.test(email)
    }

    function validar(id, invalido) {
        document.getElementById(id).classList.toggle("is-invalid", invalido)
        if (invalido) errores = true
    }

    validar("usuario", !name);
    validar("email", !validar_correo())
    validar("contraseña", password.length < 6)
    validar("confirmacion", password != confirmacion)

    if (!errores) {
        fetch("/api/users/register", {
            method: 'POST',
            headers: {
                "accept": "application/json",
                "content-type": "application/json"
            },
            body: JSON.stringify({email: email, name: name, password: password})
        })

            .then(response => {
                if (!response.ok) {
                    throw console.log("Error en la petición: " + response.message)
                }
                else
                    window.location.href = "login.html"
                return response.json()
            })
    }
}
