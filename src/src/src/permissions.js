const { PermissionFlagsBits } = require("discord-api-types/v10");

function getExecutionContext(interaction) {
  const hasGuildId = Boolean(interaction.guild_id);
  const isUserInstalled = Boolean(
    interaction.authorizing_integration_owners &&
      interaction.authorizing_integration_owners["1"]
  );

  return {
    isInGuild: hasGuildId,
    isUserInstalled
  };
}

function hasGuildPermission(interaction, permissionFlag) {
  if (!interaction.guild_id || !interaction.member || !interaction.member.permissions) {
    return false;
  }

  try {
    const memberPerms = BigInt(interaction.member.permissions);
    const adminMask = BigInt(PermissionFlagsBits.Administrator);
    if ((memberPerms & adminMask) === adminMask) {
      return true;
    }
    const required = BigInt(permissionFlag);
    return (memberPerms & required) === required;
  } catch {
    return false;
  }
}

module.exports = {
  getExecutionContext,
  hasGuildPermission,
  PermissionFlagsBits
};
