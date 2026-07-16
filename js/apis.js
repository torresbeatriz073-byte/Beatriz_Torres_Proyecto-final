// Consumo de API del Clima (Open-Meteo) para Quito
// Coordenadas aproximadas de Quito: Latitud: -0.2186, Longitud: -78.5097
export async function obtenerClimaQuito() {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=-0.2186&longitude=-78.5097&current_weather=true";
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Error de conexión con el servicio del clima");
        const data = await response.json();
        return data.current_weather;
    } catch (error) {
        console.error("Error al obtener el clima:", error);
        throw error;
    }
}

// Consumo de API de Frases Motivadoras (API pública alternativa / fallback seguro)
export async function obtenerFraseDelDia() {
    const url = "https://quoteslate.vercel.app/api/quotes/random"; // API ligera alternativa a Quotable
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Error de conexión con el servicio de frases");
        const data = await response.json();
        return {
            texto: data.quote || "El café de calidad es un abrazo cálido para el alma.",
            autor: data.author || "Anónimo"
        };
    } catch (error) {
        console.error("Error al obtener la frase:", error);
        // Fallback local seguro por si la API pública está caída
        return {
            texto: "El café fuerte es un despertador para la mente y una caricia para el espíritu.",
            autor: "Proverbio de Quito"
        };
    }
}