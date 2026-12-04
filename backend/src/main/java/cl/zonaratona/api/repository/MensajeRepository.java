package cl.zonaratona.api.repository;

import cl.zonaratona.api.model.Mensaje;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MensajeRepository extends JpaRepository<Mensaje, Long> {}
