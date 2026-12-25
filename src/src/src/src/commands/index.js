const {
  ApplicationCommandOptionType,
  ApplicationIntegrationType,
  InteractionContextType,
  PermissionFlagsBits
} = require("discord-api-types/v10");

const ALL_CONTEXTS = [
  InteractionContextType.Guild,
  InteractionContextType.BotDM,
  InteractionContextType.PrivateChannel
];

const USER_AND_GUILD_INTEGRATIONS = [
  ApplicationIntegrationType.UserInstall,
  ApplicationIntegrationType.GuildInstall
];

const COMMANDS = [
  {
    name: "help",
    description: "Muestra la lista de comandos disponibles y cómo usarlos",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS
  },
  {
    name: "ping",
    description: "Comprueba que el servidor de interacciones responde rápido",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS
  },
  {
    name: "userinfo",
    description: "Muestra información básica de un usuario",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS,
    options: [
      {
        name: "usuario",
        description: "Usuario a consultar (si lo omites, se usa tu cuenta)",
        type: ApplicationCommandOptionType.User,
        required: false
      }
    ]
  },
  {
    name: "avatar",
    description: "Muestra el avatar de un usuario",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS,
    options: [
      {
        name: "usuario",
        description: "Usuario cuyo avatar quieres ver (opcional)",
        type: ApplicationCommandOptionType.User,
        required: false
      }
    ]
  },
  {
    name: "serverinfo",
    description: "Muestra información del servidor actual (cuando se ejecuta en un servidor)",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS
  },
  {
    name: "profile",
    description: "Muestra una tarjeta de perfil rápida con menú interactivo",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS
  },
  {
    name: "botinfo",
    description: "Muestra información técnica de la aplicación",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS
  },
  {
    name: "poll",
    description: "Crea una encuesta rápida con botones interactivos",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS,
    options: [
      {
        name: "pregunta",
        description: "Pregunta de la encuesta",
        type: ApplicationCommandOptionType.String,
        required: true
      },
      {
        name: "opcion1",
        description: "Primera opción",
        type: ApplicationCommandOptionType.String,
        required: true
      },
      {
        name: "opcion2",
        description: "Segunda opción",
        type: ApplicationCommandOptionType.String,
        required: true
      }
    ]
  },
  {
    name: "embed",
    description: "Crea un mensaje con embed personalizado",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS,
    options: [
      {
        name: "titulo",
        description: "Título del embed",
        type: ApplicationCommandOptionType.String,
        required: true
      },
      {
        name: "descripcion",
        description: "Texto principal del embed",
        type: ApplicationCommandOptionType.String,
        required: true
      },
      {
        name: "color",
        description: "Color hexadecimal opcional, por ejemplo #5865F2",
        type: ApplicationCommandOptionType.String,
        required: false
      }
    ]
  },
  {
    name: "8ball",
    description: "Responde a una pregunta con la bola mágica",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: ALL_CONTEXTS,
    options: [
      {
        name: "pregunta",
        description: "¿Qué quieres preguntar?",
        type: ApplicationCommandOptionType.String,
        required: true
      }
    ]
  },
  {
    name: "clear",
    description: "Solicita borrar mensajes recientes (requiere permisos de gestionar mensajes en servidor)",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts: [InteractionContextType.Guild],
    default_member_permissions: String(PermissionFlagsBits.ManageMessages),
    options: [
      {
        name: "cantidad",
        description: "Número de mensajes (1 a 50)",
        type: ApplicationCommandOptionType.Integer,
        required: true,
        min_value: 1,
        max_value: 50
      }
    ]
  },
  {
    name: "announce",
    description: "Publica un anuncio destacado (requiere permisos de gestionar mensajes en servidor)",
    integration_types: USER_AND_GUILD_INTEGRATIONS,
    contexts
