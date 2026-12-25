const {
  ButtonStyle,
  ComponentType,
  InteractionResponseType,
  InteractionType,
  MessageFlags
} = require("discord-api-types/v10");
const {
  getExecutionContext,
  hasGuildPermission,
  PermissionFlagsBits
} = require("../permissions");

const EIGHT_BALL_ANSWERS = [
  "Sí, sin duda.",
  "Es muy probable.",
  "Pregunta de nuevo más tarde.",
  "No puedo predecirlo ahora.",
  "No cuentes con ello.",
  "Las señales apuntan a que sí."
];

function parseHexColor(input) {
  if (!input || typeof input !== "string") return 0x5865f2;
  const cleaned = input.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return 0x5865f2;
  return Number.parseInt(cleaned, 16);
}

function getOptionValue(interaction, name) {
  const options = interaction.data?.options || [];
  const found = options.find((opt) => opt.name === name);
  return found ? found.value : undefined;
}

function getActorUser(interaction) {
  return interaction.member?.user || interaction.user || null;
}

function getAvatarUrl(user) {
  if (!user || !user.id) return null;
  if (user.avatar) {
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=512`;
  }
  const index = (BigInt(user.id) >> 22n) % 6n;
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

function ephemeralResponse(content, embeds) {
  return {
    type: InteractionResponseType.ChannelMessageWithSource,
    data: {
      content,
      embeds,
      flags: MessageFlags.Ephemeral
    }
  };
}

function publicResponse(data) {
  return {
    type: InteractionResponseType.ChannelMessageWithSource,
    data
  };
}

async function handleInteraction(interaction) {
  if (interaction.type === InteractionType.Ping) {
    return { type: InteractionResponseType.Pong };
  }

  const actor = getActorUser(interaction);
  const ctx = getExecutionContext(interaction);

  if (interaction.type === InteractionType.MessageComponent) {
    const customId = interaction.data?.custom_id || "";

    if (customId.startsWith("poll_vote:")) {
      const choiceIndex = customId.split(":")[1];
      const voterName = actor?.global_name || actor?.username || "Un usuario";
      return publicResponse({
        content: `🗳️ **${voterName}** votó por la **Opción ${choiceIndex}**.`
      });
    }

    if (customId === "profile_select") {
      const selected = interaction.data?.values?.[0] || "resumen";
      const username = actor?.global_name || actor?.username || "Usuario";

      const detailMap = {
        resumen: `Perfil de **${username}** — ID: \`${actor?.id || "desconocido"}\`.`,
        instalacion: `Modo de instalación en esta interacción: **${ctx.isUserInstalled ? "User Install" : "Guild / Otro"}**.`,
        contexto: `Ubicación actual: **${ctx.isInGuild ? `Servidor (${interaction.guild_id})` : "Mensaje directo / Privado"}**.`
      };

      return ephemeralResponse(detailMap[selected] || detailMap.resumen);
    }

    return ephemeralResponse("Componente interactivo no reconocido.");
  }

  if (interaction.type !== InteractionType.ApplicationCommand) {
    return ephemeralResponse("Tipo de interacción no compatible.");
  }

  const commandName = interaction.data?.name;

  switch (commandName) {
    case "help": {
      return ephemeralResponse(null, [
        {
          title: "Comandos disponibles",
          color: 0x5865f2,
          description:
            "Funciona con **User Install** y **Guild Install** mediante Discord Interactions API v10.",
          fields: [
            {
              name: "Generales",
              value: "`/help`, `/ping`, `/userinfo`, `/avatar`, `/serverinfo`, `/profile`, `/botinfo`",
              inline: false
            },
            {
              name: "Interactivos y diversión",
              value: "`/poll`, `/embed`, `/8ball`",
              inline: false
            },
            {
              name: "Administración (solo en servidor con permisos)",
              value: "`/clear`, `/announce`",
              inline: false
            }
          ]
        }
      ]);
    }

    case "ping": {
      return ephemeralResponse("🏓 Pong! El servidor de interacciones está en línea.");
    }

    case "userinfo": {
      const targetId = getOptionValue(interaction, "usuario");
      const resolvedUser =
        (targetId && interaction.data?.resolved?.users?.[targetId]) || actor;

      if (!resolvedUser) {
        return ephemeralResponse("No pude obtener los datos del usuario.");
      }

      const displayName = resolvedUser.global_name || resolvedUser.username;
      const avatar = getAvatarUrl(resolvedUser);

      return ephemeralResponse(null, [
        {
          title: `Información de ${displayName}`,
          color: 0x2b2d31,
          thumbnail: avatar ? { url: avatar } : undefined,
          fields: [
            { name: "Usuario", value: `@${resolvedUser.username}`, inline: true },
            { name: "ID", value: `\`${resolvedUser.id}\``, inline: true },
            {
              name: "Contexto",
              value: ctx.isInGuild ? "En servidor" : "Fuera de servidor",
              inline: true
            }
          ]
        }
      ]);
    }

    case "avatar": {
      const targetId = getOptionValue(interaction, "usuario");
      const resolvedUser =
        (targetId && interaction.data?.resolved?.users?.[targetId]) || actor;
      const avatar = getAvatarUrl(resolvedUser);

      if (!avatar) {
        return ephemeralResponse("No se pudo generar el enlace del avatar.");
      }

      return ephemeralResponse(null, [
        {
          title: `Avatar de ${resolvedUser.global_name || resolvedUser.username}`,
          color: 0x5865f2,
          image: { url: avatar }
        }
      ]);
    }

    case "serverinfo": {
      if (!ctx.isInGuild) {
        return ephemeralResponse(
          "Este comando está pensado para usarse dentro de un servidor. Aquí estás en un chat privado o DM."
        );
      }

      const guildLocale = interaction.guild_locale || "No especificado";
      return ephemeralResponse(null, [
        {
          title: "Información del servidor",
          color: 0x57f287,
          fields: [
            {
