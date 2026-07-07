/*
 * Copyright 2008-present, David Karnok & Contributors
 * The file is part of the Open Imperium Galactica project.
 *
 * The code should be distributed under the LGPL license.
 * See http://www.gnu.org/licenses/lgpl.html for details.
 */

package hu.openig.model;

/**
 * Local planet resources for the advanced economy.
 * @author OpenAI, 2026.07.07.
 */
public enum EconomicResource {
    /** Construction material used by the advanced economy. */
    CONSTRUCTION_MATERIAL("constructionMaterial");

    /** The savegame identifier. */
    public final String id;

    /**
     * Constructor.
     * @param id the savegame identifier
     */
    EconomicResource(String id) {
        this.id = id;
    }

    /**
     * Find a resource by its savegame identifier.
     * @param id the identifier
     * @return the resource or null if unknown
     */
    public static EconomicResource byId(String id) {
        for (EconomicResource value : values()) {
            if (value.id.equals(id)) {
                return value;
            }
        }
        return null;
    }
}
