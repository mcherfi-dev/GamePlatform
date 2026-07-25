using System.Security.Cryptography;

namespace GamePlatform.Infrastructure.Security
{
    /// <summary>
    /// PBKDF2 hashing for Lobby.PrivatePasswordHash specifically — not a general-purpose
    /// credential hasher. Encoded format: "PBKDF2$&lt;iterations&gt;$&lt;salt base64&gt;$&lt;hash base64&gt;",
    /// self-describing so a future iteration-count bump doesn't invalidate stored hashes.
    /// </summary>
    public static class LobbyPasswordHasher
    {
        private const string Prefix = "PBKDF2";
        private const int SaltSizeBytes = 16;
        private const int HashSizeBytes = 32;
        private const int Iterations = 600_000; // OWASP baseline for PBKDF2-HMAC-SHA256
        private static readonly HashAlgorithmName Algorithm = HashAlgorithmName.SHA256;

        public static string Hash(string password)
        {
            var salt = RandomNumberGenerator.GetBytes(SaltSizeBytes);
            var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, Algorithm, HashSizeBytes);
            return $"{Prefix}${Iterations}${Convert.ToBase64String(salt)}${Convert.ToBase64String(hash)}";
        }

        public static bool Verify(string? password, string? encodedHash)
        {
            if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(encodedHash))
                return false;

            var parts = encodedHash.Split('$');
            if (parts.Length != 4 || parts[0] != Prefix || !int.TryParse(parts[1], out var iterations))
                return false;

            byte[] salt, expectedHash;
            try
            {
                salt = Convert.FromBase64String(parts[2]);
                expectedHash = Convert.FromBase64String(parts[3]);
            }
            catch (FormatException)
            {
                return false;
            }

            var actualHash = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, Algorithm, expectedHash.Length);
            return CryptographicOperations.FixedTimeEquals(actualHash, expectedHash);
        }
    }
}
